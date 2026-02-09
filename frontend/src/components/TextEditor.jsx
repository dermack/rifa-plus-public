import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Italic, Underline, List, ListOrdered } from 'lucide-react'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'

export function TextEditor({ value, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit, TextStyle, Color],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  if (!editor) return null

  const buttonClass = (isActive) =>
    `p-2 rounded-md border flex items-center justify-center transition ${
      isActive
        ? 'bg-blue-600 text-white border-blue-600'
        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
    }`

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Descrição da Rifa
      </label>

      <div className="border border-gray-300 rounded-md">
        {/* Toolbar */}
        <div className="flex gap-2 p-2 border-b bg-gray-50 rounded-t-md">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={buttonClass(editor.isActive('bold'))}
          >
            <Bold size={16} />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={buttonClass(editor.isActive('italic'))}
          >
            <Italic size={16} />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={buttonClass(editor.isActive('underline'))}
          >
            <Underline size={16} />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={buttonClass(editor.isActive('bulletList'))}
          >
            <List size={16} />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={buttonClass(editor.isActive('orderedList'))}
          >
            <ListOrdered size={16} />
          </button>
        </div>

        {/* Editor */}
        <EditorContent
          editor={editor}
          className="min-h-[150px] px-3 py-2 text-sm focus:outline-none"
        />
      </div>
    </div>
  )
}
