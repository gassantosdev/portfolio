import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/admin/classes";
import { adminContent } from "@/lib/admin-content";

type RejectFormProps = {
  commentId: string;
  reason: string;
  disabled: boolean;
  onReasonChange: (reason: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export function RejectForm(props: RejectFormProps) {
  const { commentId, reason, disabled, onReasonChange, onConfirm, onCancel } = props;
  const { reasonLabel, reasonPlaceholder, confirmReject, cancel } = adminContent.moderation;
  const fieldId = `reason-${commentId}`;

  return (
    <div className="mt-5">
      <label htmlFor={fieldId} className="mb-1.5 block text-base text-text-secondary">
        {reasonLabel}
      </label>
      <textarea
        id={fieldId}
        value={reason}
        onChange={(event) => onReasonChange(event.target.value)}
        minLength={3}
        maxLength={500}
        rows={3}
        placeholder={reasonPlaceholder}
        className="w-full rounded-[28px] border-2 border-field bg-bg-primary px-5 py-4 text-text-primary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent"
      />
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={disabled || reason.trim().length < 3}
          onClick={onConfirm}
          className={PRIMARY_BUTTON}
        >
          {confirmReject}
        </button>
        <button type="button" onClick={onCancel} className={SECONDARY_BUTTON}>
          {cancel}
        </button>
      </div>
    </div>
  );
}
