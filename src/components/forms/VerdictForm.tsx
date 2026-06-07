import { Save } from "lucide-react";
import { RichTextEditor } from "@/components/forms/RichTextEditor";

type VerdictFormProps = {
  action: (formData: FormData) => void;
  defaultValues?: {
    case_number?: string;
    accused?: string;
    accused_rank?: string;
    content?: string;
    status?: string;
  };
  submitLabel?: string;
};

export function VerdictForm({
  action,
  defaultValues,
  submitLabel = "Salvar Veredicto",
}: VerdictFormProps) {
  return (
    <form
      action={action}
      className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl shadow-black/20"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <label>
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Número do caso
          </span>
          <input
            name="case_number"
            required
            defaultValue={defaultValues?.case_number}
            placeholder="Ex: 001"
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

        <label>
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Réu / envolvido
          </span>
          <input
            name="accused"
            defaultValue={defaultValues?.accused}
            placeholder="Nome do réu ou envolvido"
            className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
          />
        </label>

        <label>
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Patente do réu
          </span>
          <input
            name="accused_rank"
            defaultValue={defaultValues?.accused_rank}
            placeholder="Ex: 2º Sargento"
            className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
          />
        </label>

        <div className="md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Conteúdo completo do veredicto
          </span>

          <RichTextEditor name="content" defaultValue={defaultValues?.content} />
        </div>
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