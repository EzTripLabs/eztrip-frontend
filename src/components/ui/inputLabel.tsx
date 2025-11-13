import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface InputWithLabelProps extends React.ComponentProps<"input"> {
  label: string;
  nameId: string;
}

export function InputWithLabel({
  label,
  nameId,
  className,
  type,
  ...props
}: InputWithLabelProps) {
  return (
    <div className="grid w-full items-center gap-0.5">
      <Label htmlFor={nameId} className="text-sm font-medium mb-0.5">
        {label}
      </Label>
      <Input id={nameId} type={type} {...props} />
    </div>
  );
}
