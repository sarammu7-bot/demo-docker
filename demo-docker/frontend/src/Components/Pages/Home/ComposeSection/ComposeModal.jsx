import React, { useState, useRef, useEffect } from "react";
import {
  sendMail,
  getDraftMails,
  saveDraft,
  updateDraft,
  getDraftById,
  publishDraft,
} from "../../../../api/api";
import { EmailEditor } from "./EmailEditor";
import {
  ComposeModalCrossIcon,
  ComposeModalExpandIcon,
} from "../../../../assets/icons/Icons2";

export const ComposeModal = ({
  isOpen,
  onClose,
  onSendSuccess,
  draftData = null,
}) => {
  const [formData, setFormData] = useState({
    to: "",
    cc: "",
    bcc: "",
    subject: "",
    body: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCCBCC, setShowCCBCC] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [draftId, setDraftId] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const quillRef = useRef(null);
  const isCCBCCVisible = isExpanded || showCCBCC;

  useEffect(() => {
    if (!isOpen) return;
    if (draftData) {
      setFormData({
        to: draftData.receiver_email || "",
        subject: draftData.subject || "",
        body: draftData.body || "",
        cc: "",
        bcc: "",
      });

      setDraftId(draftData.id);
    } else {
      // Fresh compose
      setFormData({
        to: "",
        cc: "",
        bcc: "",
        subject: "",
        body: "",
      });
      setDraftId(null);
    }
  }, [draftData, isOpen]);

  useEffect(() => {
    if (!draftId) return;

    const timeout = setTimeout(() => {
      updateDraft(draftId, {
        receiver_email: formData.to,
        subject: formData.subject,
        body: formData.body,
      });
    }, 2000); // autosave after 2s idle

    return () => clearTimeout(timeout);
  }, [formData, draftId]);  
  
  useEffect(() => {
    const closeMenu = () => setActiveMenu(null);
    window.addEventListener("click", closeMenu);

    return () => window.removeEventListener("click", closeMenu);
  }, []);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAttachmentClick = () => {
    const input = document.createElement("input");

    input.type = "file";
    input.multiple = true;

    input.accept =
      "image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar";

    input.click();

    input.onchange = (e) => {
      const files = Array.from(e.target.files);

      const newAttachments = files.map((file) => ({
        id: Date.now() + Math.random(),
        file,
        name: file.name,
        size: file.size,
        uploading: false,
      }));

      setAttachments((prev) => [...prev, ...newAttachments]);
    };
  };

  const handleRemoveAttachment = (id) => {
    setAttachments((prev) => prev.filter((attachment) => attachment.id !== id));
  };

  const handleSend = async () => {
    if (!formData.to.trim()) {
      setError("Recipient (To) is required");
      return;
    }

    setIsLoading(true);
    setError("");

    // Sanitize email-safe HTML
    let cleanBody = formData.body || "";

    // Replace <mark> with inline background style
    cleanBody = cleanBody
      .replace(/<mark>/g, '<span style="background-color:#ffff00;">')
      .replace(/<\/mark>/g, "</span>");

    // Convert rgb() to hex
    cleanBody = cleanBody.replace(
      /rgb\((\d+),\s*(\d+),\s*(\d+)\)/g,
      (match, r, g, b) => {
        return (
          "#" +
          [r, g, b]
            .map((x) => parseInt(x).toString(16).padStart(2, "0"))
            .join("")
        );
      },
    );
    try {
      const mailPayload = {
        receiver_email: formData.to,
        subject: formData.subject,
        // body: formData.body,
        body: cleanBody,
      };

      if (draftId) {
        await updateDraft(draftId, mailPayload);
        await publishDraft(draftId);
      } else {
        const mailData = new FormData();
        mailData.append("receiver_email", formData.to);
        mailData.append("subject", formData.subject);
        // mailData.append("body", formData.body);
        mailData.append("body", cleanBody);

        attachments.forEach((att) => {
          mailData.append("files", att.file);
        });
        await sendMail(mailData);
      }

      setFormData({ to: "", cc: "", bcc: "", subject: "", body: "" });
      setAttachments([]);
      setDraftId(null);
      onSendSuccess();
      setError("");
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Failed to send email",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = async () => {
    const hasContent = formData.to || formData.subject || formData.body;

    if (hasContent) {
      const mailData = {
        receiver_email: formData.to,
        subject: formData.subject,
        body: formData.body,
      };

      try {
        if (draftId) {
          await updateDraft(draftId, mailData);
        } else {
          const response = await saveDraft(mailData);
          setDraftId(response.data.id);
        }
      } catch (err) {
        console.error("Draft save failed");
      }
    }
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 bg-[#00000029] z-50 ${isExpanded ? "flex justify-end" : "flex items-center justify-center"}`}
      onClick={handleClose}
    >
      <div
        className={`bg-white overflow-hidden transition-all duration-300 ${isExpanded ? "fixed top-[24px] bottom-[24px] right-[24px] bottom-[24px] w-[783px] min-h-screen rounded-[12px]" : "w-[583px] h-[613px] rounded-[17.24px] overflow-hidden"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[linear-gradient(135deg,#4E73FF42_26%,#B9A0FF8A_54%)] h-[79px] text-black p-4 flex justify-between items-center">
          <h2 className="w-[138px] h-[24px] inter-bold text-[20px] leading-[100%] tracking-[0]">
            New Message
          </h2>
          <div className="flex items-center gap-[22px]">
            <button
              onClick={() => setIsExpanded((prev) => !prev)}
              className="text-black hover:text-gray-700 w-8 h-8 flex items-center justify-center"
            >
              {" "}
              <ComposeModalExpandIcon />{" "}
            </button>
            <button
              onClick={handleClose}
              className="text-black hover:text-gray-700 text-xl w-8 h-8 flex items-center justify-center"
            >
              {" "}
              <ComposeModalCrossIcon />{" "}
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
          <div className="space-y-[16px]">
            <div>
              <div className="flex items-center justify-between mb-[8px]">
                <label className="text-[#000000] text-[12px] inter-regular">
                  To
                </label>

                {!isExpanded && (
                  <div className="flex items-center gap-[8px]">
                    <span className="text-[12px] text-[#000000] inter-medium">
                      Show CC & BCC
                    </span>

                    <button
                      className={`flex items-center w-[42px] h-[23px] rounded-[12px] px-[2px] transition-colors duration-200 ${
                        showCCBCC ? "bg-[#6A37F5]" : "bg-[#EDECFF]"
                      }`}
                      onClick={() => setShowCCBCC((prev) => !prev)}
                      aria-pressed={showCCBCC}
                      type="button"
                    >
                      <div
                        className={`w-[19px] h-[19px] rounded-full transition-all duration-200 ${
                          showCCBCC ? "bg-white" : "bg-[#6A37F5]"
                        }`}
                        style={{
                          transform: showCCBCC
                            ? "translateX(19px)"
                            : "translateX(0)",
                        }}
                      ></div>
                    </button>
                  </div>
                )}
              </div>

              <input
                type="text"
                name="to"
                value={formData.to}
                onChange={handleChange}
                placeholder="Recipient"
                className="w-full h-[30px] px-[14px] border border-[#EAEAEA] rounded-[8px] text-[12px] focus:outline-none focus:border-[#6A37F5]"
              />
            </div>

            {isCCBCCVisible && (
              <>
                <div>
                  <label className="block text-[#000000] text-[12px] font-medium mb-[8px]">
                    CC
                  </label>
                  <input
                    type="text"
                    name="cc"
                    value={formData.cc}
                    onChange={handleChange}
                    placeholder="CC"
                    className="w-full h-[30px] px-[14px] border border-[#EAEAEA] rounded-[8px] text-[12px] focus:outline-none focus:border-[#6A37F5]"
                  />
                </div>

                <div>
                  <label className="block text-[#000000] text-[12px] font-medium mb-[8px]">
                    BCC
                  </label>
                  <input
                    type="text"
                    name="bcc"
                    value={formData.bcc}
                    onChange={handleChange}
                    placeholder="BCC"
                    className="w-full h-[30px] px-[14px] border border-[#EAEAEA] rounded-[8px] text-[12px] focus:outline-none focus:border-[#6A37F5]"
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-[20px]">
            <label className="block text-[#000000] text-[12px] mb-[8px] inter-regular">
              Subject
            </label>

            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Your subject"
              className="w-full h-[30px] px-[14px] border border-[#EAEAEA] rounded-[8px] text-[12px] focus:outline-none focus:border-[#6A37F5]"
            />
          </div>

          <div className="mt-[20px]">
            <label className="block text-[#000000] text-[12px] mb-[8px] inter-regular">
              Message
            </label>

            <EmailEditor
              value={formData.body}
              onChange={(val) =>
                setFormData((prev) => ({ ...prev, body: val }))
              }
              handleAttachmentClick={handleAttachmentClick}
            />
          </div>
          {attachments.map((attachment) => {
            const ext = attachment.name.split(".").pop().toLowerCase();
            const isImage = ["png", "jpg", "jpeg", "gif", "webp"].includes(ext);

            return (
              <div
                key={attachment.id}
                className="relative flex items-center gap-2 bg-[#F3F3F7] rounded-[10px] px-2 py-2 w-[170px]"
              >
                {/* Preview */}
                <div className="w-[42px] h-[32px] bg-white rounded border overflow-hidden flex items-center justify-center">
                  {isImage ? (
                    <img
                      src={URL.createObjectURL(attachment.file)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[14px]">📄</span>
                  )}
                </div>

                {/* File info */}
                <div className="flex flex-col overflow-hidden">
                  <span className="text-[11px] font-medium truncate">
                    {attachment.name}
                  </span>

                  <span className="text-[10px] text-[#8A8A8A]">
                    {formatFileSize(attachment.size)}
                  </span>
                </div>

                {/* 3 dots menu */}
                <button
                  onClick={() => setActiveMenu(attachment.id)}
                  className="ml-auto text-gray-400"
                >
                  ⋮
                </button>

                {/* Dropdown menu */}
                {activeMenu === attachment.id && (
                  <div className="absolute top-[45px] right-0 bg-white shadow-lg rounded-[10px] text-[12px] w-[130px] z-50">
                    <button className="block w-full text-left px-3 py-2 hover:bg-gray-100">
                      Preview
                    </button>

                    <button
                      onClick={() => handleRemoveAttachment(attachment.id)}
                      className="block w-full text-left px-3 py-2 hover:bg-gray-100"
                    >
                      Remove
                    </button>

                    <button className="block w-full text-left px-3 py-2 hover:bg-gray-100">
                      Upload to Drive
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 rounded text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 flex justify-end items-center">
          <div className="flex space-x-3 w-[78px] h-[32px]">
            <button
              onClick={handleSend}
              disabled={isLoading}
              className="inter-regular px-4 py-2 bg-[#6A37F5] text-white rounded-[16px] text-[12px] cursor-pointer"
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};