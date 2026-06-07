import { Save } from "lucide-react";
import { RichTextEditor } from "@/components/forms/RichTextEditor";

type SitePageFormProps = {
  action: (formData: FormData) => void;
  defaultValue?: string | null;
  submitLabel?: string;
};

export function SitePageForm({
  action,
  defaultValue,
  submitLabel = "Salvar conteúdo",
}: SitePageFormProps) {
  return (
    <form
      action={action}
      className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl shadow-black/20"
    >
      <div>
        <span className="mb-2 block text-sm font-bold text-zinc-300">
          Conteúdo completo
        </span>

        <RichTextEditor name="content" defaultValue={defaultValue} />
      </div>

      <div className="mt-7 border-t border-zinc-800 pt-6">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-6 py-3 font-bold text-white"
        >
          <Save className="h-5 w-5" />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}