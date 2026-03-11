import React, { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import Color from "@tiptap/extension-color";
import {TextStyle} from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import FontFamily from "@tiptap/extension-font-family";
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ImageUploadIcon,
  ItalicIcon,
  TextDropdownArrowIcon,
  TextIcon,
  UnderlineIcon,
  LinkIcon,
  UnLinkIcon,
  StrikeThroughIcon,
  HighlighterIcon,
  FontColorIcon,
} from "../../../../assets/icons/Icons2";
import { DriveIcon } from "../../../../assets/icons/Icons";

export const EmailEditor = ({ value, onChange, handleAttachmentClick }) => {
  const [showTextMenu, setShowTextMenu] = useState(false);
  const [showTextColor, setShowTextColor] = useState(false);
  const [showBgColor, setShowBgColor] = useState(false);
  const [currentTextColor, setCurrentTextColor] = useState("#000000");
  const [currentBgColor, setCurrentBgColor] = useState("#ffff00");

  const COLORS = [
    "#000000",
    "#434343",
    "#666666",
    "#999999",
    "#b7b7b7",
    "#d9d9d9",
    "#efefef",
    "#ff0000",
    "#ff9900",
    "#ffff00",
    "#00ff00",
    "#00ffff",
    "#0000ff",
    "#9900ff",
    "#f4cccc",
    "#fce5cd",
    "#fff2cc",
    "#d9ead3",
    "#d0e0e3",
    "#cfe2f3",
    "#d9d2e9",
    "#ea9999",
    "#f9cb9c",
    "#ffe599",
    "#b6d7a8",
    "#a2c4c9",
    "#9fc5e8",
    "#b4a7d6",
    "#e06666",
    "#f6b26b",
    "#ffd966",
    "#93c47d",
    "#76a5af",
    "#6fa8dc",
    "#8e7cc3",
    "#cc0000",
    "#e69138",
    "#f1c232",
    "#6aa84f",
    "#45818e",
    "#3d85c6",
    "#674ea7",
  ];

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      FontFamily,
      Link.configure({ openOnClick: false }),
      Image,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Highlight.configure({
        multicolor: true,
        renderHTML({ HTMLAttributes }) {
          return [
            "span",
            {
              style: `background-color: ${HTMLAttributes.color || "#ffff00"}`,
            },
            0,
          ];
        },
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  const addImage = () => {
    const url = prompt("Enter Image URL");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const setLink = () => {
    const url = prompt("Enter URL");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const unsetLink = () => {
    editor.chain().focus().unsetLink().run();
  };

  const ColorPicker = ({ onSelect }) => (
    <div className="absolute top-8 left-0 bg-white p-3 border rounded shadow grid grid-cols-7 gap-2 z-50 w-[250px]">
      {COLORS.map((color) => (
        <div
          key={color}
          onClick={() => onSelect(color)}
          className="w-5 h-5 cursor-pointer border"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );

  return (
    <div className="border border-[#EAEAEA] rounded-[8px] relative">
      <div className="flex items-center gap-[14px] px-4 py-2 bg-[#F3F3F3] border-b border-[#EAEAEA] text-[13px] [&>button]:cursor-pointer">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowTextMenu((prev) => !prev)}
            className="flex items-center justify-center gap-[6px] cursor-pointer"
          >
            <TextIcon />
            <TextDropdownArrowIcon />
          </button>

          {showTextMenu && (
            <div className="absolute top-8 left-0 bg-white border border-[#EAEAEA] rounded shadow-md w-[140px] z-50">
              <button
                onClick={() => {
                  editor.chain().focus().setFontFamily("Inter").run();
                  setShowTextMenu(false);
                }}
                className={`p-1 rounded ${
                  editor.isActive("bold") ? "text-[#6A37F5]" : "text-black"
                }`}
              >
                Inter
              </button>

              <button
                onClick={() => {
                  editor.chain().focus().setFontFamily("Arial").run();
                  setShowTextMenu(false);
                }}
                className={`p-1 rounded ${
                  editor.isActive("bold") ? "text-[#6A37F5]" : "text-black"
                }`}
              >
                Arial
              </button>
            </div>
          )}
        </div>

        <div className="w-[1px] h-4 bg-gray-300" />
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "font-bold text-[#6A37F5]" : ""}
        >
          <BoldIcon />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "italic text-[#6A37F5]" : ""}
        >
          <ItalicIcon />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={
            editor.isActive("underline") ? "underline text-[#6A37F5]" : ""
          }
        >
          <UnderlineIcon />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={editor.isActive("strike") ? "text-[#6A37F5]" : ""}
        >
          <StrikeThroughIcon />
        </button>
        {/* TEXT COLOR */}
        <div className="relative">
          <button
            onClick={() => {
              setShowTextColor(!showTextColor);
              setShowBgColor(false);
            }}
            className="flex flex-col items-center justify-center"
          >
            <span
              style={{
                borderBottom: `2px solid ${currentTextColor}`,
                borderRadius: "2px",
                width: "16px",
              }}
            >
              <FontColorIcon />
            </span>
          </button>

          {showTextColor && (
            <ColorPicker
              onSelect={(color) => {
                editor.chain().focus().setColor(color).run();
                setCurrentTextColor(color);
                setShowTextColor(false);
              }}
            />
          )}
        </div>

        {/* BACKGROUND COLOR */}
        <div className="relative">
          <button
            onClick={() => {
              setShowBgColor(!showBgColor);
              setShowTextColor(false);
            }}
            className="flex flex-col items-center"
          >
            <span style={{ borderBottom: `3px solid ${currentBgColor}` }}>
              <HighlighterIcon />
            </span>
          </button>

          {showBgColor && (
            <ColorPicker
              onSelect={(color) => {
                editor.chain().focus().setHighlight({ color }).run();
                setCurrentBgColor(color);
                setShowBgColor(false);
              }}
            />
          )}
        </div>
        <button
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeftIcon />
        </button>
        <button
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenterIcon />
        </button>
        <button
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRightIcon />
        </button>
        <button
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        >
          <AlignJustifyIcon />
        </button>
        <div className="w-[1px] h-4 bg-gray-300" />
        <button onClick={setLink}>
          <LinkIcon />
        </button>
        <button onClick={unsetLink}>
          <UnLinkIcon />
        </button>
        {/* <button onClick={addImage}>
          <ImageUploadIcon />
        </button> */}
        <button onClick={handleAttachmentClick}>
          <DriveIcon stroke="black" />
        </button>
      </div>
      <EditorContent
        editor={editor}
        className="h-[122px] px-4 overflow-y-auto [&_.ProseMirror]:min-h-full [&_.ProseMirror]:py-3 [&_.ProseMirror]:outline-none"
      />
    </div>
  );
};