import { Save } from "lucide-react";
import { RichTextEditor } from "@/components/forms/RichTextEditor";

type DocumentFormProps = {
    action: (formData: FormData) => void;
    defaultValues?: {
        title?: string;
        slug?: string;
        category?: string;
        summary?: string;
        content?: string;
        status?: string;
        attachment_url?: string | null;
    };
    submitLabel?: string;
};

export function DocumentForm({
    action,
    defaultValues,
    submitLabel = "Salvar Documento",
}: DocumentFormProps) {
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
                        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    />
                </label>


                <label>
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Categoria
                    </span>

                    <select
                        name="category"
                        defaultValue={
                            defaultValues?.category ||
                            "Outros"
                        }
                        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    >
                        <option>Regimentos</option>
                        <option>Orientações</option>
                        <option>Manuais</option>
                        <option>Protocolos administrativos</option>
                        <option>Material Complementar de Formação</option>
                        <option>Outros</option>
                    </select>
                </label>

                <label>
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Status
                    </span>

                    <select
                        name="status"
                        defaultValue={
                            defaultValues?.status ||
                            "rascunho"
                        }
                        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    >
                        <option value="rascunho">
                            Rascunho
                        </option>
                        <option value="publicado">
                            Publicado
                        </option>
                        <option value="arquivado">
                            Arquivado
                        </option>
                    </select>
                </label>

                <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Resumo
                    </span>

                    <textarea
                        name="summary"
                        rows={3}
                        defaultValue={
                            defaultValues?.summary
                        }
                        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    />
                </label>

                <div className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Conteúdo
                    </span>

                    <RichTextEditor name="content" defaultValue={defaultValues?.content} />
                </div>

                <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        PDF
                    </span>

                    <input
                        name="attachment"
                        type="file"
                        accept="application/pdf"
                        className="w-full"
                    />

                    {defaultValues?.attachment_url && (
                        <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                            <a
                                href={defaultValues.attachment_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-block text-sm font-bold text-green-400 hover:text-green-300"
                            >
                                Ver PDF atual
                            </a>

                            <label className="mt-4 flex items-center gap-3 text-sm text-zinc-300">
                                <input
                                    type="checkbox"
                                    name="remove_attachment"
                                    value="true"
                                    className="h-4 w-4 accent-red-600"
                                />
                                Remover PDF atual
                            </label>

                            <p className="mt-2 text-xs text-zinc-500">
                                Só será possível remover o PDF se o documento possuir conteúdo textual.
                            </p>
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