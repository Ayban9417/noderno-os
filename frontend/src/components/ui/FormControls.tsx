import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

const fieldClass =
  "mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

type FieldInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export const FieldInput = ({ label, ...props }: FieldInputProps) => (
  <label className="block text-sm font-medium text-slate-700">
    {label}
    <input className={fieldClass} {...props} />
  </label>
);
type FieldSelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  children: ReactNode;
};

export const FieldSelect = ({ label, children, ...props }: FieldSelectProps) => (
  <label className="block text-sm font-medium text-slate-700">
    {label}
    <select className={fieldClass} {...props}>
      {children}
    </select>
  </label>
);

type FieldTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
};

export const FieldTextarea = ({ label, ...props }: FieldTextareaProps) => (
  <label className="block text-sm font-medium text-slate-700">
    {label}
    <textarea className={fieldClass} {...props} />
  </label>
);
