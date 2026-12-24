import asyncio
import logging

from dotenv import load_dotenv
from livekit import agents, rtc
from livekit.agents import Agent, AgentServer, AgentSession, JobContext, room_io
from livekit.plugins import noise_cancellation, silero
from livekit.plugins.turn_detector.multilingual import MultilingualModel

from prompt_store import (
    DEFAULT_INSTRUCTIONS,
    load_instructions,
    parse_instructions_metadata,
)

load_dotenv(override=True)

INSTRUCTIONS_TOPIC = "agent-instructions"

logger = logging.getLogger("voice-agent")


class Assistant(Agent):
    def __init__(self, instructions: str = DEFAULT_INSTRUCTIONS) -> None:
        super().__init__(
            instructions=instructions,
        )


server = AgentServer()


@server.rtc_session()
async def entrypoint(ctx: JobContext):
    initial_instructions = (
        parse_instructions_metadata(ctx.job.metadata)
        or load_instructions()
    )
    assistant = Assistant(instructions=initial_instructions)

    async def apply_instructions(new_instructions: str, source: str) -> None:
        cleaned = new_instructions.strip()
        if not cleaned or cleaned == assistant.instructions:
            return
        logger.info("Updating agent instructions from %s", source)
        await assistant.update_instructions(cleaned)

    def on_instructions_stream(
        reader: rtc.TextStreamReader, participant_identity: str
    ) -> None:
        async def _read_and_apply() -> None:
            try:
                text = await reader.read_all()
                await apply_instructions(text, f"text stream ({participant_identity})")
            except rtc.StreamError as err:
                logger.warning("Failed reading instructions stream: %s", err)
            except Exception:
                logger.exception("Failed updating instructions from stream")

        asyncio.create_task(_read_and_apply())

    def on_participant_connected(participant: rtc.RemoteParticipant) -> None:
        meta_instructions = parse_instructions_metadata(participant.metadata)
        if meta_instructions:
            asyncio.create_task(
                apply_instructions(
                    meta_instructions, f"participant metadata ({participant.identity})"
                )
            )

    ctx.room.register_text_stream_handler(INSTRUCTIONS_TOPIC, on_instructions_stream)
    ctx.room.on("participant_connected", on_participant_connected)

    # Configure natural, interruptible human-like voice pipeline
    session = AgentSession(
        stt="assemblyai/universal-streaming:en",
        llm="openai/gpt-4.1-mini",
        tts="cartesia/sonic-3:9626c31c-bec5-4cca-baa8-f8ba9e84c8bc",
        vad=silero.VAD.load(),
        turn_detection=MultilingualModel(),
        allow_interruptions=True,
        min_interruption_duration=0.35,
        min_interruption_words=0,
        false_interruption_timeout=1.5,
        resume_false_interruption=True,
        min_endpointing_delay=0.4,
        max_endpointing_delay=3.0,
        preemptive_generation=True,
        expressive=True,
    )

    await session.start(
        agent=assistant,
        room=ctx.room,
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=noise_cancellation.BVC(),
            ),
        ),
    )

    for participant in ctx.room.remote_participants.values():
        meta_instructions = parse_instructions_metadata(participant.metadata)
        if meta_instructions:
            await apply_instructions(
                meta_instructions, f"existing participant ({participant.identity})"
            )
            break

    await session.generate_reply(
        instructions="Greet the user warmly and naturally in one short sentence, and ask how you can help."
    )


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    agents.cli.run_app(server)
