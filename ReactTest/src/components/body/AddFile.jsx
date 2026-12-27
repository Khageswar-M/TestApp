import { useRef, useState } from "react";
import axios from "axios";
import ComponentTitle from "../common/ComponentTitle";

const API_URL = "http://localhost:8089/api/resumes";

const AddFile = () => {
    const fileInputRef = useRef(null);

    const [selectedFile, setSelectedFile] = useState(null);
    const [resumeId, setResumeId] = useState(null);

    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [stage, setStage] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [dragging, setDragging] = useState(false);

    const handleFile = (file) => {
        setError("");
        setSuccess("");

        if (!file) return;

        const allowedTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a PDF, DOC, or DOCX file.");
            return;
        }

        setSelectedFile(file);
    };

    const handleFileChange = (e) => {
        handleFile(e.target.files[0]);
    };

    const handleDrop = (e) => {
        e.preventDefault();

        setDragging(false);

        const file = e.dataTransfer.files[0];

        handleFile(file);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setError("Please select a file first.");
            return;
        }

        setUploading(true);
        setError("");
        setSuccess("");
        setProgress(10);
        setStage("Uploading...");

        const formData = new FormData();

        formData.append("file", selectedFile);

        try {
            const response = await axios.post(
                `${API_URL}/upload`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            const id = response.data.resumeId;

            setResumeId(id);
            setProgress(20);
            setStage("File received");

            setSuccess("File uploaded successfully.");

            startProgressPolling(id);

        } catch (error) {

            console.error(error);

            setUploading(false);
            setProgress(0);

            setError(
                error.response?.data?.message ||
                "Unable to upload the file."
            );
        }
    };

    const startProgressPolling = (id) => {

        const interval = setInterval(async () => {

            try {

                const response = await axios.get(
                    `${API_URL}/${id}/progress`
                );

                const data = response.data;

                setProgress(data.progress);
                setStage(data.stage);

                if (
                    data.progress >= 100 ||
                    data.status === "COMPLETED"
                ) {
                    clearInterval(interval);

                    setProgress(100);
                    setStage("Completed");
                    setUploading(false);
                }

                if (data.status === "FAILED") {

                    clearInterval(interval);

                    setUploading(false);

                    setError(
                        "Something went wrong while processing the file."
                    );
                }

            } catch (error) {

                console.error(
                    "Progress polling failed:",
                    error
                );

                clearInterval(interval);

                setUploading(false);

                setError(
                    "Unable to check file processing progress."
                );
            }

        }, 1000);
    };

    const handleDelete = async () => {

        if (!resumeId) return;

        try {

            await axios.delete(
                `${API_URL}/${resumeId}`
            );

            setSelectedFile(null);
            setResumeId(null);
            setProgress(0);
            setStage("");
            setSuccess("File deleted successfully.");
            setError("");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

        } catch (error) {

            console.error(error);

            setError(
                "Unable to delete the file."
            );
        }
    };

    const handleRemoveSelectedFile = () => {

        setSelectedFile(null);
        setProgress(0);
        setStage("");
        setSuccess("");
        setError("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handlePreview = () => {

        if (!resumeId) return;

        window.open(
            `${API_URL}/${resumeId}`,
            "_blank"
        );
    };

    return (
        <div className="w-full min-h-screen p-5 sm:p-6 lg:p-8">

            <ComponentTitle title="Add file" />

            <div className="mt-6 w-full max-w-3xl mx-auto">

                {/* Main Card */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">

                    {/* Header */}
                    <div className="px-5 py-4 border-b border-gray-200">

                        <h2 className="text-lg font-semibold text-gray-800">
                            Upload your file
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Upload a PDF or Word document to continue.
                        </p>

                    </div>


                    {/* Body */}
                    <div className="p-5 sm:p-6">

                        {/* Upload Area */}
                        {!selectedFile && (

                            <div
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setDragging(true);
                                }}
                                onDragLeave={() => {
                                    setDragging(false);
                                }}
                                onDrop={handleDrop}
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                                className={`
                                    cursor-pointer
                                    border-2 border-dashed
                                    rounded-lg
                                    px-5 py-12
                                    text-center
                                    transition
                                    ${
                                        dragging
                                            ? "border-gray-700 bg-gray-50"
                                            : "border-gray-300 hover:border-gray-500 hover:bg-gray-50"
                                    }
                                `}
                            >

                                <div className="flex flex-col items-center">

                                    {/* Icon */}
                                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">

                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="w-6 h-6 text-gray-600"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={1.7}
                                                d="M12 16V4m0 0l-4 4m4-4l4 4M5 20h14"
                                            />
                                        </svg>

                                    </div>

                                    <p className="mt-4 text-sm font-medium text-gray-700">
                                        Click to upload
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        or drag and drop your file here
                                    </p>

                                    <p className="mt-3 text-xs text-gray-400">
                                        PDF, DOC or DOCX
                                    </p>

                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="hidden"
                                    accept=".pdf,.doc,.docx"
                                    onChange={handleFileChange}
                                />

                            </div>
                        )}


                        {/* Selected File */}
                        {selectedFile && (

                            <div className="border border-gray-200 rounded-lg p-4">

                                <div className="flex items-start justify-between gap-4">

                                    <div className="flex items-center gap-3 min-w-0">

                                        <div className="w-10 h-10 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center">

                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="w-5 h-5 text-gray-600"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.7}
                                                    d="M7 3h7l5 5v13H7a2 2 0 01-2-2V5a2 2 0 012-2z"
                                                />

                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.7}
                                                    d="M14 3v6h6"
                                                />

                                            </svg>

                                        </div>


                                        <div className="min-w-0">

                                            <p className="text-sm font-medium text-gray-800 truncate">
                                                {selectedFile.name}
                                            </p>

                                            <p className="text-xs text-gray-500 mt-1">
                                                {(
                                                    selectedFile.size /
                                                    1024 /
                                                    1024
                                                ).toFixed(2)}{" "}
                                                MB
                                            </p>

                                        </div>

                                    </div>


                                    {!uploading && !resumeId && (

                                        <button
                                            onClick={
                                                handleRemoveSelectedFile
                                            }
                                            className="text-sm text-gray-500 hover:text-red-600 transition"
                                        >
                                            Remove
                                        </button>

                                    )}

                                </div>


                                {/* Progress */}
                                {(uploading || resumeId) && (

                                    <div className="mt-5">

                                        <div className="flex justify-between items-center mb-2">

                                            <span className="text-xs font-medium text-gray-600">
                                                {stage || "Processing"}
                                            </span>

                                            <span className="text-xs font-medium text-gray-700">
                                                {progress}%
                                            </span>

                                        </div>


                                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">

                                            <div
                                                className="h-full bg-gray-800 rounded-full transition-all duration-500"
                                                style={{
                                                    width: `${progress}%`,
                                                }}
                                            />

                                        </div>

                                    </div>
                                )}

                            </div>
                        )}


                        {/* Error */}
                        {error && (

                            <div className="mt-4 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                                {error}
                            </div>

                        )}


                        {/* Success */}
                        {success && (

                            <div className="mt-4 px-4 py-3 rounded-lg border border-green-200 bg-green-50 text-sm text-green-700">
                                {success}
                            </div>

                        )}


                        {/* Buttons */}
                        <div className="mt-6 flex flex-col sm:flex-row gap-3">

                            {!resumeId && (

                                <button
                                    onClick={handleUpload}
                                    disabled={
                                        !selectedFile ||
                                        uploading
                                    }
                                    className="
                                        flex-1
                                        h-11
                                        rounded-lg
                                        bg-gray-900
                                        text-white
                                        text-sm
                                        font-medium
                                        transition
                                        hover:bg-gray-800
                                        disabled:opacity-50
                                        disabled:cursor-not-allowed
                                    "
                                >
                                    {uploading
                                        ? "Processing..."
                                        : "Upload file"}
                                </button>

                            )}


                            {resumeId && (

                                <>
                                    <button
                                        onClick={handlePreview}
                                        className="
                                            flex-1
                                            h-11
                                            rounded-lg
                                            border
                                            border-gray-300
                                            bg-white
                                            text-gray-700
                                            text-sm
                                            font-medium
                                            hover:bg-gray-50
                                            transition
                                        "
                                    >
                                        View file
                                    </button>

                                    <button
                                        onClick={handleDelete}
                                        className="
                                            flex-1
                                            h-11
                                            rounded-lg
                                            bg-red-600
                                            text-white
                                            text-sm
                                            font-medium
                                            hover:bg-red-700
                                            transition
                                        "
                                    >
                                        Delete file
                                    </button>
                                </>

                            )}

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default AddFile;