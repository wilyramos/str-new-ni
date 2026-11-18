// File: frontend/components/ui/RichTextEditorExtended.tsx

const EditorThemeExtended = {
  ltr: "text-left",
  rtl: "text-right",
  
  // Párrafos
  paragraph: "mb-3 leading-relaxed",
  
  // Citas
  quote: "border-l-4 border-status-info pl-4 italic text-text-tertiary my-4 bg-status-info-light/50 py-2 rounded-r",
  
  // Encabezados
  heading: {
    h1: "text-4xl font-bold mb-4 mt-8 leading-tight text-text-primary",
    h2: "text-3xl font-semibold mb-3 mt-6 leading-tight text-text-secondary",
    h3: "text-2xl font-semibold mb-2 mt-5 text-text-secondary",
    h4: "text-xl font-medium mb-2 mt-4 text-text-secondary",
    h5: "text-lg font-medium mb-2 mt-3 text-text-secondary",
    h6: "text-base font-medium mb-2 mt-3 text-text-secondary",
  },
  
  // Listas
  list: {
    nested: {
      listitem: "pl-6",
    },
    ol: "list-decimal pl-8 mb-4 space-y-1",
    ul: "list-disc pl-8 mb-4 space-y-1",
    listitem: "mb-1",
  },
  
  // Imágenes
  image: "editor-image max-w-full h-auto rounded",
  
  // Enlaces
  link: "text-status-info hover:text-status-info hover:underline cursor-pointer font-medium",
  
  // Textos con estilos
  text: {
    bold: "font-bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "line-through",
    underlineStrikethrough: "underline line-through",
    code: "bg-surface-secondary border border-border-primary rounded px-2 py-0.5 font-mono text-sm text-status-warning-text",
    subscript: "subscript",
    superscript: "superscript",
  },
  
  // Tablas
  table: "border-collapse border border-border-primary w-full my-4 text-sm rounded overflow-hidden",
  tableCell: "border border-border-primary p-3 align-top",
  tableCellHeader: "bg-surface-secondary font-semibold text-text-secondary",
  tableRow: "hover:bg-brand-secondary-light transition-colors",
  
  // Bloques de código
  codeblock: "bg-brand-primary text-text-inverse rounded my-4 p-4 overflow-x-auto font-mono text-sm",
  
  // Divisores
  hr: "my-6 border-t-2 border-border-primary",
  
  // Contenedor del editor
  root: "prose prose-sm dark:prose-invert max-w-none",
  
  // Placeholder
  placeholder: "text-text-tertiary/60 text-sm",
};

export default EditorThemeExtended;