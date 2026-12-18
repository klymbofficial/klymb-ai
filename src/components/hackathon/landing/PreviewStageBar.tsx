import { setHackathonPreviewStage } from "@/app/(learn)/learn/hackathon/actions";
import { PREVIEW_STAGES, type PreviewStage } from "@/lib/hackathon-preview";

/**
 * Previews and `next dev` only (lib/hackathon-preview): a strip at the top of
 * the hackathon page that forces the event's stage in this browser, so the
 * live page can be tried before kickoff. Never drawn on production.
 */
export function PreviewStageBar({ stage }: { stage: PreviewStage | null }) {
  const options = [{ stage: "real", label: "Real dates" }, ...PREVIEW_STAGES];
  return (
    <div className="hk-preview-bar" role="region" aria-label="Preview stage switch">
      <p className="hk-preview-bar__label"><b>Preview only</b> · Hackathon stage:</p>
      <div className="hk-preview-bar__options">
        {options.map((o) => {
          const on = (stage ?? "real") === o.stage;
          return (
            <form key={o.stage} action={setHackathonPreviewStage}>
              <input type="hidden" name="stage" value={o.stage} />
              <button type="submit" aria-pressed={on} className={`hk-preview-bar__btn${on ? " is-on" : ""}`}>{o.label}</button>
            </form>
          );
        })}
      </div>
    </div>
  );
}
