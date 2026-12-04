import { useId, type ReactNode } from "react";
import { Radio, type RadioProps } from "./radio";

export type RadioCardProps = Omit<RadioProps, "children"> & {
  label: string;
  description?: string;
  children?: ReactNode;
};

export function RadioCard({ label, description, children, "aria-describedby": describedBy, ...props }: RadioCardProps) {
  const detailsId = useId();
  const hasDetails = Boolean(description) || children != null;
  const descriptionIds = [hasDetails && detailsId, describedBy].filter(Boolean).join(" ");

  return (
    <Radio data-variant="card" aria-label={label} aria-describedby={descriptionIds || undefined} {...props}>
      <span data-radio-card-copy="">
        <span data-radio-card-label="">{label}</span>{" "}
        {hasDetails && (
          <span id={detailsId} data-radio-card-details="">
            {description && <span>{description} </span>}
            {children}
          </span>
        )}
      </span>
    </Radio>
  );
}
