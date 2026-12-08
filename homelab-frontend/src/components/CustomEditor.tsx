"use client";
import dynamic from "next/dynamic";
import React from "react";

type InsertMode = "clean" | "inline" | "block";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

const CustomEditor = React.memo(function CustomEditor({
  ref,
  readonly = false,
  placeholder = "Start typings...",
  className = "",
  value,
  onBlur,
  buttons = [
    "font",
    "fontsize",
    "brush",
    "|",
    "bold",
    "underline",
    "italic",
    "|",
    "align",
    "|",
    "lineHeight",
    "|",
    "ul",
    "ol",
    "|",
    "table",
    "hr",
    "|",
    "preview",
    "fullsize",
  ],
  removeButtons = [],
  height,
  minHeight = 100,
  name,
}: {
  ref?: any;
  readonly?: boolean;
  placeholder?: any;
  className?: any;
  value?: any;
  onBlur?: any;
  buttons?: any[];
  removeButtons?: any[];
  height?: any;
  minHeight?: any;
  name?: string;
}) {
  const config = {
    readonly: readonly, // all options from https://xdsoft.net/jodit/docs/,
    placeholder: placeholder,
    toolbar: true,
    buttons: buttons,
    buttonsLG: buttons,
    buttonsMD: buttons,
    buttonsSM: buttons,
    buttonsXS: buttons,
    removeButtons: removeButtons,
    height: height,
    minHeight: minHeight,
    showCharsCounter: false,
    showWordsCounter: false,
    showXPathInStatusbar: false,
    font: "Times New Roman",
    tableResizer: false,
    cleanHTML: {
      fillEmptyParagraph: false, // Avoid adding empty paragraphs
      removeEmptyElements: true, // Clean up empty elements
      allowTags: {
        h1: "h1",
        h2: "h2",
        h3: "h3",
        h4: "h4",
        h5: "h5",
        h6: "h6",
        p: "p",
        // a: {
        //   href: "href",
        // },
        table: "table",
        tbody: "tbody",
        thead: "thead",
        tfoot: "tfoot",
        tr: "tr",
        td: "td",
        th: "th",
        span: "span",
        strong: "strong",
        u: "u",
        i: "i",
        em: "em",
        ul: "ul",
        ol: "ol",
        li: "li",
        hr: "hr",
        // style: "style",
        br: "br",
        // div: "div",
        // section: "section",
        // className: "className",
        // class: "class",
      },
      removeTags: {
        script: true,
        style: true,
        img: true,
        div: true,
        section: true,
        className: true,
        class: true,
      },
      removeEmptyBlocks: true,
    },
    pastePlainText: true,
    askBeforePasteHTML: true,
    processPasteHTML: true,
    askBeforePasteFromWord: false,
    processPasteFromWord: true,
    defaultActionOnPasteFromWord: "clean" as InsertMode as any,
    clipboard: {
      // Automatically paste as plain text
      pastePlain: true,
    },
    cleanPaste: true, // Ensures content is pasted as plain text
    sanitize: true, // Enables sanitization of HTML
    controls: {
      fontsize: {
        list: {
          "8": "9",
          "9": "9",
          "10": "10",
          "11": "11",
          "12": "12",
          "13": "13",
          "14": "14",
          "15": "15",
          "16": "16",
          "17": "17",
          "18": "18",
          "20": "20",
          "22": "22",
          "24": "24",
          "26": "26",
          "28": "28",
          "30": "30",
          "32": "32",
          "34": "34",
          "36": "36",
          "38": "38",
          "40": "40",
          "44": "44",
          "48": "48",
          "52": "52",
          "56": "56",
          "60": "60",
          "64": "64",
          "68": "68",
          "72": "72",
        },
      },
      font: {
        list: {
          "Roboto Medium, Arial,sans-serif": "Roboto",
          "'Times New Roman', Times, serif": "Times New Roman",
          "Arial, Helvetica, sans-serif": "Arial",
          " 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif":
            "Segoe UI, Tahoma",
          "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif": "Impact",
          "-apple-system,BlinkMacSystemFont,'Segoe WPC','Segoe UI',HelveticaNeue-Light,Ubuntu,'Droid Sans',sans-serif":
            "OS System Font",
        },
      },
    },
  };

  return (
    <div className="prose max-w-full">
      <JoditEditor
        name={name}
        ref={ref}
        className={className}
        value={value}
        config={config}
        onBlur={(newContent) => onBlur(newContent)} // preferred to use only this option to update the content for performance reasons
      />
    </div>
  );
});

export default CustomEditor;
