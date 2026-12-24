"use client";

import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { contentService } from "@/api/services/content/content.service";

type TinyMCEOnInit = NonNullable<ComponentProps<typeof TinyMCEEditor>["onInit"]>;
type TinyMCEInstance = Parameters<TinyMCEOnInit>[1];

export interface JoditEditorWrapperProps {
  value?: string;
  onChange?: (content: string) => void;
  onBlur?: (content: string) => void;
  height?: number;
  placeholder?: string;
  showYearToken?: boolean;
  yearToken?: string;
  config?: {
    setup?: (editor: TinyMCEInstance) => void;
    toolbar?: string;
    [key: string]: unknown;
  };
}

export default function JoditEditorWrapper({
  value,
  onChange,
  onBlur,
  height = 420,
  placeholder = "Start typing...",
  showYearToken = false,
  yearToken = "{{year}}",
  config: configOverrides = {},
}: JoditEditorWrapperProps) {
  const [editorValue, setEditorValue] = useState(value || "");

  // Sync external value changes without causing infinite loops
  useEffect(() => {
    if (value !== undefined && value !== editorValue) {
      setEditorValue(value || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const {
    setup: overrideSetup,
    toolbar: overrideToolbar,
    ...editorOverrides
  } = configOverrides || {};

  const serializedOverrides = JSON.stringify(editorOverrides);

  const init = useMemo(
    () => ({
      height,
      menubar: false,
      placeholder,
      plugins: [
        "advlist",
        "autolink",
        "lists",
        "link",
        "image",
        "media",
        "table",
        "codesample",
        "searchreplace",
        "visualblocks",
        "visualchars",
        "code",
        "fullscreen",
        "insertdatetime",
        "preview",
        "anchor",
        "help",
        "wordcount",
        "charmap",
        "emoticons",
        "nonbreaking",
        "pagebreak",
        "template",
        "importcss",
        "directionality",
      ],
      toolbar_mode: "wrap" as const,
      branding: false,
      promotion: false,
      base_zindex: 100000,
      content_style:
        "body { font-family: Inter, Arial, sans-serif; font-size: 15px; line-height: 1.7; padding: 12px; } table { border-collapse: collapse; width: 100%; } table td, table th { border: 1px solid #cbd5e1; padding: 8px 10px; }",
      paste_data_images: true,
      automatic_uploads: true,
      images_upload_handler: async (blobInfo: { blob: () => Blob; filename: () => string }) => {
        const blob = blobInfo.blob();
        const file = new File([blob], blobInfo.filename() || `editor-image-${Date.now()}.png`, {
          type: blob.type || "image/png",
        });
        const uploaded = await contentService.uploadImageToImageKit(
          file,
          "/portfolio/blogs/content",
          "blogContent",
        );
        return uploaded.url;
      },
      setup: (editor: TinyMCEInstance) => {
        if (showYearToken) {
          editor.ui.registry.addButton("insertYearToken", {
            text: "Year",
            tooltip: "Insert year token",
            onAction: () => editor.insertContent(yearToken),
          });

          editor.ui.registry.addMenuItem("insertYearToken", {
            text: "Insert year token",
            onAction: () => editor.insertContent(yearToken),
          });
        }

        if (typeof overrideSetup === "function") {
          overrideSetup(editor);
        }
      },
      ...editorOverrides,
      toolbar: `${
        overrideToolbar ||
        "undo redo | blocks | bold italic underline strikethrough | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image media table | codesample code preview fullscreen"
      }${showYearToken ? " | insertYearToken" : ""}`,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      height,
      placeholder,
      serializedOverrides,
      overrideSetup,
      overrideToolbar,
      showYearToken,
      yearToken,
    ],
  );

  return (
    <div className="relative w-full h-full">
      <style>{`
        /* Ensure TinyMCE popups override Tailwind modals and any display resets */
        .tox-tinymce-aux, .tox-fullscreen {
          z-index: 9999999 !important;
        }
        .tox-dialog-wrap__backdrop {
          backdrop-filter: none !important;
          background-color: rgba(0, 0, 0, 0.3) !important;
        }
      `}</style>
      <TinyMCEEditor
        tinymceScriptSrc="https://cdnjs.cloudflare.com/ajax/libs/tinymce/6.8.3/tinymce.min.js"
        value={editorValue}
        init={init}
        onEditorChange={(newContent) => {
          setEditorValue(newContent);
          if (onChange) {
            onChange(newContent);
          }
        }}
        onBlur={(_event, editor) => {
          const content = editor?.getContent?.() ?? editorValue;
          if (onChange) onChange(content);
          if (onBlur) onBlur(content);
        }}
      />
    </div>
  );
}
