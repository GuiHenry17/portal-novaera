"use client";

import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  ImageIcon,
  Italic,
  LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo,
  Undo,
} from "lucide-react";

type RichTextEditorProps = {
  name: string;
  defaultValue?: string | null;
};

export function RichTextEditor({ name, defaultValue }: RichTextEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [html, setHtml] = useState(defaultValue || "");
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class:
            "mx-auto my-6 h-auto max-h-[520px] w-full max-w-[760px] object-contain border border-zinc-800 bg-zinc-950",
        },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: "text-green-400 underline underline-offset-4",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: defaultValue || "",
    immediatelyRender: false,
    onUpdate({ editor }) {
      setHtml(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[380px] rounded-b-2xl bg-zinc-950 px-4 py-4 text-sm leading-7 text-zinc-100 outline-none prose prose-invert max-w-none prose-img:mx-auto prose-img:max-h-[520px] prose-img:w-full prose-img:max-w-[760px] prose-img:object-contain",
      },
    },
  });

  async function uploadImage(file: File) {
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/editor-image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao enviar imagem.");
      }

      editor
        ?.chain()
        .focus()
        .setImage({
          src: data.url,
          alt: file.name,
          title: file.name,
        })
        .run();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Erro ao enviar imagem.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function addLink() {
    const url = window.prompt("Cole o link:");

    if (!url) return;

    editor?.chain().focus().setLink({ href: url }).run();
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950">
      <input type="hidden" name={name} value={html} readOnly />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) uploadImage(file);
        }}
      />

      <div className="flex flex-wrap gap-2 border-b border-zinc-800 bg-zinc-900/70 p-3">
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <Heading1 className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <Heading2 className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <Bold className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <Italic className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <List className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().toggleOrderedList().run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <ListOrdered className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().toggleBlockquote().run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <Quote className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().setTextAlign("left").run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <AlignLeft className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().setTextAlign("center").run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <AlignCenter className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().setTextAlign("right").run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <AlignRight className="h-4 w-4" />
        </button>

        <button type="button" onClick={addLink} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <LinkIcon className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300 disabled:opacity-50"
        >
          <ImageIcon className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().undo().run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <Undo className="h-4 w-4" />
        </button>

        <button type="button" onClick={() => editor?.chain().focus().redo().run()} className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:border-green-700 hover:text-green-300">
          <Redo className="h-4 w-4" />
        </button>

        {uploading && (
          <span className="flex items-center px-3 text-xs font-bold uppercase tracking-[0.14em] text-green-400">
            Enviando imagem...
          </span>
        )}
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}