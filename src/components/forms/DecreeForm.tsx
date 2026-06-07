import { Save } from "lucide-react";
import { RichTextEditor } from "@/components/forms/RichTextEditor";

type DecreeFormProps = {
  action: (formData: FormData) => void;
  defaultValues?: {
    number?: string;
    title?: string;
    slug?: string;
    content?: string;
    effective_date?: string | null;
    status?: string;
    attachment_url?: string | null;
  };
  submitLabel?: string;
};

export function DecreeForm({
  action,
  defaultValues,
  submitLabel = "Salvar Decreto",
}: DecreeFormProps) {
  return (
    <form
      action={action}
      className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl shadow-black/20"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <label>
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Número do decreto
          </span>
          <input
            name="number"
            required
            defaultValue={defaultValues?.number}
            placeholder="Ex: 001/2026"
            className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
          />
        </label>

        <label>
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Data de vigência
          </span>
          <input
            name="effective_date"
            type="date"
            defaultValue={defaultValues?.effective_date || ""}
            className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
          />
        </label>

        <label className="md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Título
          </span>
          <input
            name="title"
            required
            defaultValue={defaultValues?.title}
            placeholder="Ex: Decreto de Reestruturação Administrativa"
            className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
          />
        </label>


        <label>
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Status
          </span>
          <select
            name="status"
            defaultValue={defaultValues?.status || "rascunho"}
            className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
          >
            <option value="rascunho">Rascunho</option>
            <option value="publicado">Publicado</option>
            <option value="arquivado">Arquivado</option>
          </select>
        </label>

        <div className="md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Conteúdo do decreto
          </span>
          <RichTextEditor name="content" defaultValue={defaultValues?.content} />
        </div>

        <label className="md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Anexo
          </span>

          <input
            name="attachment"
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp,image/jpg"
            className="w-full rounded-2xl border border-dashed border-zinc-700 bg-zinc-950 px-4 py-4 text-sm text-zinc-400 file:mr-4 file:rounded-xl file:border-0 file:bg-green-600 file:px-4 file:py-2 file:font-bold file:text-white hover:border-green-700"
          />

          {defaultValues?.attachment_url && (
            <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <a
                href={defaultValues.attachment_url}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-sm font-bold text-green-400 hover:text-green-300"
              >
                Ver Anexo atual
              </a>

              <label className="mt-4 flex items-center gap-3 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  name="remove_attachment"
                  value="true"
                  className="h-4 w-4 accent-red-600"
                />
                Remover Anexo atual
              </label>
            </div>
          )}
        </label>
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