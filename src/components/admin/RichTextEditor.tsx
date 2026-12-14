import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  RemoveFormatting,
  Undo2,
  Redo2,
} from "lucide-react";

const PRESET_COLORS = [
  { label: "ডিফল্ট (কালো)", value: "#171717" },
  { label: "লাল", value: "#dc2626" },
  { label: "নীল", value: "#0875a1" },
  { label: "সবুজ", value: "#007a6e" },
  { label: "ধূসর", value: "#525252" },
];

function toEditorHtml(value = ""): string {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/<(?:p|div|h[1-6]|ul|ol|li|blockquote|br|strong|b|em|i|u|span)\b/i.test(raw)) {
    return raw;
  }
  return raw
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const escaped = line
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return `<p>${escaped}</p>`;
    })
    .join("");
}

type ToolbarButtonProps = {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
};

function ToolbarButton({ active, disabled, onClick, title, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={Boolean(active)}
      className={`inline-flex items-center justify-center w-8 h-8 rounded text-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? "bg-neutral-900 text-white"
          : "text-neutral-700 hover:bg-neutral-200/80"
      }`}
    >
      {children}
    </button>
  );
}

type RichTextEditorProps = {
  id?: string;
  value?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
};

export default function RichTextEditor({
  id,
  value = "",
  onChange,
  placeholder = "সংবাদের সম্পূর্ণ বিবরণ অনুচ্ছেদ আকারে লিখুন…",
}: RichTextEditorProps) {
  const lastEmittedRef = useRef(value);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      TextStyle,
      Color,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: toEditorHtml(value),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id: id || "content",
        "data-placeholder": placeholder,
        class:
          "dgn-rich-editor-content min-h-[280px] p-4 font-serif text-base leading-relaxed text-neutral-900 focus:outline-none",
      },
    },
    onUpdate({ editor: current }) {
      const html = current.isEmpty ? "" : current.getHTML();
      lastEmittedRef.current = html;
      onChange?.(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedRef.current) return;
    const normalized = toEditorHtml(value);
    if (editor.getHTML() !== normalized) {
      editor.commands.setContent(normalized, { emitUpdate: false });
    }
    lastEmittedRef.current = value;
  }, [editor, value]);

  const currentColor = (editor?.getAttributes("textStyle")?.color as string) || "#171717";

  return (
    <div className="rounded-md border border-neutral-300 bg-white focus-within:ring-2 focus-within:ring-[#0875a1] focus-within:border-transparent overflow-hidden">
      <div
        className="flex flex-wrap items-center gap-1 px-2 py-1.5 bg-neutral-50 border-b border-neutral-200"
        role="toolbar"
        aria-label="টেক্সট ফরম্যাটিং"
      >
        <ToolbarButton
          active={editor?.isActive("bold")}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          title="বোল্ড / গাঢ় (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive("italic")}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          title="ইটালিক / বাঁকা (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive("underline")}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          title="আন্ডারলাইন (Ctrl+U)"
        >
          <UnderlineIcon className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive("strike")}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleStrike().run()}
          title="স্ট্রাইকথ্রু"
        >
          <Strikethrough className="w-4 h-4" />
        </ToolbarButton>

        <span className="w-px h-5 bg-neutral-300 mx-1" aria-hidden="true" />

        <label
          title="টেক্সটের রঙ বাছাই করুন"
          className="inline-flex items-center gap-1 px-1.5 h-8 rounded hover:bg-neutral-200/80 cursor-pointer text-xs font-semibold text-neutral-700"
        >
          <span>A</span>
          <input
            type="color"
            value={currentColor}
            disabled={!editor}
            onChange={(e) => editor?.chain().focus().setColor(e.target.value).run()}
            className="w-5 h-5 p-0 border-0 bg-transparent cursor-pointer"
            aria-label="টেক্সটের রঙ"
          />
        </label>

        <div className="inline-flex items-center gap-1 px-1">
          {PRESET_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor?.chain().focus().setColor(c.value).run()}
              disabled={!editor}
              title={c.label}
              aria-label={c.label}
              className="w-4 h-4 rounded-full border border-neutral-300 cursor-pointer hover:scale-110 transition-transform"
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>

        <span className="w-px h-5 bg-neutral-300 mx-1" aria-hidden="true" />

        <ToolbarButton
          active={editor?.isActive({ textAlign: "left" })}
          disabled={!editor}
          onClick={() => editor?.chain().focus().setTextAlign("left").run()}
          title="বামে অ্যালাইন"
        >
          <AlignLeft className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive({ textAlign: "center" })}
          disabled={!editor}
          onClick={() => editor?.chain().focus().setTextAlign("center").run()}
          title="মাঝে অ্যালাইন"
        >
          <AlignCenter className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive({ textAlign: "right" })}
          disabled={!editor}
          onClick={() => editor?.chain().focus().setTextAlign("right").run()}
          title="ডানে অ্যালাইন"
        >
          <AlignRight className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive({ textAlign: "justify" })}
          disabled={!editor}
          onClick={() => editor?.chain().focus().setTextAlign("justify").run()}
          title="জাস্টিফাই (দুই পাশ সমান)"
        >
          <AlignJustify className="w-4 h-4" />
        </ToolbarButton>

        <span className="w-px h-5 bg-neutral-300 mx-1" aria-hidden="true" />

        <ToolbarButton
          active={editor?.isActive("heading", { level: 2 })}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          title="বড় উপ-শিরোনাম (H2)"
        >
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive("heading", { level: 3 })}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          title="ছোট উপ-শিরোনাম (H3)"
        >
          <Heading3 className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive("bulletList")}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          title="বুলেট তালিকা"
        >
          <List className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive("orderedList")}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          title="নম্বর তালিকা"
        >
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          active={editor?.isActive("blockquote")}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          title="উদ্ধৃতি"
        >
          <Quote className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          disabled={!editor}
          onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
          title="ফরম্যাটিং মুছুন"
        >
          <RemoveFormatting className="w-4 h-4" />
        </ToolbarButton>

        <span className="w-px h-5 bg-neutral-300 mx-1" aria-hidden="true" />

        <ToolbarButton
          disabled={!editor || !editor.can().undo()}
          onClick={() => editor?.chain().focus().undo().run()}
          title="পূর্বাবস্থা (Ctrl+Z)"
        >
          <Undo2 className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          disabled={!editor || !editor.can().redo()}
          onClick={() => editor?.chain().focus().redo().run()}
          title="পুনরায় (Ctrl+Y)"
        >
          <Redo2 className="w-4 h-4" />
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
