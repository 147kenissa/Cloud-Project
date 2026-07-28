import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, List, ListOrdered, Quote, Code, CheckSquare } from 'lucide-react';
import { useEffect, forwardRef, useImperativeHandle } from 'react';

export interface TipTapEditorRef {
  undo: () => void;
  insertContent: (content: string, position: 'append' | 'replace' | 'insert_below') => void;
}

interface TipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
  onSelectionUpdate?: (text: string) => void;
}

export const TipTapEditor = forwardRef<TipTapEditorRef, TipTapEditorProps>(({ content, onChange, onSelectionUpdate }, ref) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Placeholder.configure({
        placeholder: 'Start typing your note here... (Markdown supported)',
        emptyEditorClass: 'is-editor-empty',
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base dark:prose-invert focus:outline-none max-w-none w-full min-h-[200px]',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    onSelectionUpdate: ({ editor }) => {
      if (onSelectionUpdate) {
        const { from, to } = editor.state.selection;
        const text = editor.state.doc.textBetween(from, to, ' ');
        onSelectionUpdate(text);
      }
    }
  });

  useImperativeHandle(ref, () => ({
    undo: () => {
      editor?.chain().focus().undo().run();
    },
    insertContent: (htmlContent: string, position: 'append' | 'replace' | 'insert_below') => {
      if (!editor) return;
      
      if (position === 'replace') {
        // Replaces the current selection with the new content
        editor.chain().focus().insertContent(htmlContent).run();
      } else if (position === 'insert_below') {
        // Inserts a separator and content after the current selection
        editor.chain().focus().insertContent(`<hr><p><em>AI Response:</em></p>${htmlContent}`).run();
      } else {
        // Appends to the very end of the document
        editor.chain().focus().focus('end').insertContent(`<br>${htmlContent}`).run();
      }
    }
  }));

  // Sync content when the note changes from outside (e.g., opening a different note)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="relative w-full">
      {editor && (
        <BubbleMenu 
          editor={editor} 
          className="flex bg-glass/90 backdrop-blur-xl border border-border/50 shadow-xl rounded-xl overflow-hidden"
        >
          <button
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-2 hover:bg-foreground/5 transition-colors ${editor.isActive('bold') ? 'text-primary' : 'text-foreground/70'}`}
          >
            <Bold size={16} />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-2 hover:bg-foreground/5 transition-colors ${editor.isActive('italic') ? 'text-primary' : 'text-foreground/70'}`}
          >
            <Italic size={16} />
          </button>
          <div className="w-px bg-border/50 my-1 mx-1" />
          <button
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-2 hover:bg-foreground/5 transition-colors ${editor.isActive('bulletList') ? 'text-primary' : 'text-foreground/70'}`}
          >
            <List size={16} />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`p-2 hover:bg-foreground/5 transition-colors ${editor.isActive('orderedList') ? 'text-primary' : 'text-foreground/70'}`}
          >
            <ListOrdered size={16} />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            className={`p-2 hover:bg-foreground/5 transition-colors ${editor.isActive('taskList') ? 'text-primary' : 'text-foreground/70'}`}
          >
            <CheckSquare size={16} />
          </button>
          <div className="w-px bg-border/50 my-1 mx-1" />
          <button
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`p-2 hover:bg-foreground/5 transition-colors ${editor.isActive('blockquote') ? 'text-primary' : 'text-foreground/70'}`}
          >
            <Quote size={16} />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            className={`p-2 hover:bg-foreground/5 transition-colors ${editor.isActive('codeBlock') ? 'text-primary' : 'text-foreground/70'}`}
          >
            <Code size={16} />
          </button>
        </BubbleMenu>
      )}
      
      <EditorContent editor={editor} className="w-full" />
    </div>
  );
});
