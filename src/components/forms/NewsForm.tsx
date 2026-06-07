import { Save } from "lucide-react";
import { RichTextEditor } from "@/components/forms/RichTextEditor";

type NewsFormProps = {
    action: (formData: FormData) => void;
    defaultValues?: {
        title?: string;
        subtitle?: string;
        summary?: string;
        slug?: string;
        content?: string;
        category?: string;
        status?: string;
        featured?: boolean;
        cover_image?: string | null;
    };
    submitLabel?: string;
};

export function NewsForm({
    action,
    defaultValues,
    submitLabel = "Salvar Matéria",
}: NewsFormProps) {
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
                        placeholder="Ex: Nova fase de treinamentos é anunciada"
                        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    />
                </label>

                <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Subtítulo
                    </span>
                    <input
                        name="subtitle"
                        defaultValue={defaultValues?.subtitle}
                        placeholder="Linha auxiliar da matéria"
                        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    />
                </label>

                <label>
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Categoria
                    </span>
                    <select
                        name="category"
                        defaultValue={defaultValues?.category || "Outros"}
                        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    >
                        <option>Institucional</option>
                        <option>Operações</option>
                        <option>Treinamentos</option>
                        <option>Promoções</option>
                        <option>Eventos</option>
                        <option>Comunicados</option>
                        <option>Investigação</option>
                        <option>Especial</option>
                        <option>Outros</option>
                    </select>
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

                <label className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
                    <input
                        type="checkbox"
                        name="featured"
                        value="true"
                        defaultChecked={defaultValues?.featured}
                        className="h-4 w-4 accent-green-600"
                    />
                    Destacar matéria
                </label>

                <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Resumo
                    </span>
                    <textarea
                        name="summary"
                        rows={3}
                        defaultValue={defaultValues?.summary}
                        placeholder="Resumo curto exibido nos cards do jornal..."
                        className="w-full resize-none rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    />
                </label>

                <div className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Conteúdo da matéria
                    </span>

                    <RichTextEditor name="content" defaultValue={defaultValues?.content} />
                </div>

                <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-bold text-zinc-300">
                        Imagem de capa
                    </span>

                    <input
                        name="cover_image"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="w-full rounded-2xl border border-dashed border-zinc-700 bg-zinc-950 px-4 py-4 text-sm text-zinc-400 file:mr-4 file:rounded-xl file:border-0 file:bg-green-600 file:px-4 file:py-2 file:font-bold file:text-white hover:border-green-700"
                    />

                    {defaultValues?.cover_image && (
                        <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                            <img
                                src={defaultValues.cover_image}
                                alt="Capa atual"
                                className="mb-4 max-h-64 w-full rounded-xl object-cover"
                            />

                            <label className="flex items-center gap-3 text-sm text-zinc-300">
                                <input
                                    type="checkbox"
                                    name="remove_cover"
                                    value="true"
                                    className="h-4 w-4 accent-red-600"
                                />
                                Remover capa atual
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