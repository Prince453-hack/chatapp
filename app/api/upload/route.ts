import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { db } from "@/src/db/init";
import { fileUploads } from "@/src/db/schema";
import { requireAuth } from "@/src/utils/auth";
import { eq, desc } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const formData = await request.formData();

    const file = formData.get("file") as File;
    const messageId = formData.get("messageId") as string;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "File type not allowed" },
        { status: 400 }
      );
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 10MB" },
        { status: 400 }
      );
    }

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2);
    const fileExtension = path.extname(file.name);
    const fileName = `${timestamp}-${randomString}${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Save file info to database
    const fileUploadResult = await db.insert(fileUploads).values({
      messageId: messageId ? parseInt(messageId) : undefined,
      originalName: file.name,
      fileName,
      filePath: `/uploads/${fileName}`,
      fileSize: file.size,
      mimeType: file.type,
      uploadedBy: authUser.id,
      uploaderType: "admin",
    });

    const uploadedFile = {
      id: fileUploadResult[0].insertId,
      originalName: file.name,
      fileName,
      filePath: `/uploads/${fileName}`,
      fileSize: file.size,
      mimeType: file.type,
      url: `/uploads/${fileName}`,
    };

    return NextResponse.json({
      message: "File uploaded successfully",
      file: uploadedFile,
    });
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET /api/upload - List uploaded files (optional, for admin management)
export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);

    const files = await db
      .select({
        id: fileUploads.id,
        originalName: fileUploads.originalName,
        fileName: fileUploads.fileName,
        filePath: fileUploads.filePath,
        fileSize: fileUploads.fileSize,
        mimeType: fileUploads.mimeType,
        createdAt: fileUploads.createdAt,
      })
      .from(fileUploads)
      .where(eq(fileUploads.uploaderType, "admin"))
      .orderBy(desc(fileUploads.createdAt))
      .limit(50);

    return NextResponse.json({ files });
  } catch (error) {
    console.error("List files error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
