import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { sanitizePath, validateFileType, sanitizeLog } from '@/lib/security';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const options = formData.get('options');

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type and size
    const maxSize = parseInt(process.env.MAX_FILE_SIZE || '5242880'); // 5MB default
    const allowedTypes = process.env.ALLOWED_FILE_TYPES || 'application/pdf';
    
    if (!validateFileType(file.name, allowedTypes)) {
      return NextResponse.json(
        { success: false, error: 'Only PDF files are allowed' },
        { status: 400 }
      );
    }
    
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: `File size exceeds ${maxSize / 1024 / 1024}MB limit` },
        { status: 400 }
      );
    }

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'pdfs');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename with path sanitization
    const fileId = uuidv4();
    const fileExtension = path.extname(file.name);
    const fileName = `${fileId}${fileExtension}`;
    
    try {
      const sanitizedFileName = sanitizePath(fileName);
      const filePath = path.join(uploadDir, sanitizedFileName);
      
      // Ensure the file path is within the upload directory
      const resolvedPath = path.resolve(filePath);
      const resolvedUploadDir = path.resolve(uploadDir);
      if (!resolvedPath.startsWith(resolvedUploadDir)) {
        throw new Error('Invalid file path');
      }

      // Convert File to Buffer and save
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(resolvedPath, buffer);

      // Generate URL
      const fileUrl = `/uploads/pdfs/${sanitizedFileName}`;

      return NextResponse.json({
        success: true,
        url: fileUrl,
        filename: sanitizedFileName,
        originalName: file.name,
        size: file.size,
        id: fileId,
      });
    } catch (pathError) {
      return NextResponse.json(
        { success: false, error: 'Invalid file path' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('PDF upload error:', sanitizeLog(error instanceof Error ? error.message : String(error)));
    return NextResponse.json(
      { 
        success: false, 
        error: 'Upload failed' 
      },
      { status: 500 }
    );
  }
}