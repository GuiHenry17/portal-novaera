import { Save } from "lucide-react";
import { RichTextEditor } from "@/components/forms/RichTextEditor";

type AnnouncementFormProps = {
  action: (formData: FormData) => void;
  defaultValues?: {
    title?: string;
    slug?: string;
    content?: string;
    pinned?: boolean;
    status?: string;
  };
  submitLabel?: string;
};

export function AnnouncementForm({
  action,
  defaultValues,
  submitLabel = "Salvar Comunicado",
}: AnnouncementFormProps) {
  return (
    <form
      action={action}
      className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl shadow-black/20"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <label className="md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Título
          </span>
          <input
            name="title"
            required
            defaultValue={defaultValues?.title}
            placeholder="Ex: Comunicado Oficial de Atualização Legislativa"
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

        <label className="md:col-span-2 flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
          <input
            type="checkbox"
            name="pinned"
            value="true"
            defaultChecked={defaultValues?.pinned}
            className="h-4 w-4 accent-green-600"
          />
          Fixar comunicado no topo
        </label>

        <div className="md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-zinc-300">
            Conteúdo do comunicado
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