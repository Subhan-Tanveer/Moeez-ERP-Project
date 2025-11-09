import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/utils/auth';
import { join, resolve, extname } from 'path';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { cwd } from 'process';
import { sanitizePath, validateFileType, sanitizeLog } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    // Temporarily using system user for authentication
    const user = { id: 'system', role: 'SUPER_ADMIN' }
    // const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type and size
    const maxSize = parseInt(process.env.MAX_FILE_SIZE || '5242880'); // 5MB default
    const allowedTypes = 'image/jpeg,image/png,image/gif';
    
    if (!validateFileType(file.name, allowedTypes)) {
      return NextResponse.json(
        { error: 'Only JPEG, PNG, and GIF images are allowed' },
        { status: 400 }
      );
    }

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File size must be less than ${maxSize / 1024 / 1024}MB` },
        { status: 400 }
      );
    }

    console.log('File details:', {
      name: sanitizeLog(file.name),
      size: file.size,
      type: sanitizeLog(file.type)
    });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Use cwd() for better compatibility
    const baseDir = cwd();
    const uploadDir = join(baseDir, 'public', 'uploads', 'logos');
    
    console.log('Upload paths:', {
      baseDir: sanitizeLog(baseDir),
      uploadDir: sanitizeLog(uploadDir)
    });
    
    try {
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }
    } catch (mkdirError) {
      console.error('Failed to create upload directory:', sanitizeLog(mkdirError instanceof Error ? mkdirError.message : String(mkdirError)));
      throw new Error('Failed to create upload directory');
    }

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const fileExt = extname(file.name).toLowerCase();
    const filename = `company-logo-${uniqueSuffix}${fileExt}`;
    
    try {
      const sanitizedFilename = sanitizePath(filename);
      const filepath = join(uploadDir, sanitizedFilename);
      
      // Ensure the file path is within the upload directory
      const resolvedPath = resolve(filepath);
      const resolvedUploadDir = resolve(uploadDir);
      if (!resolvedPath.startsWith(resolvedUploadDir)) {
        throw new Error('Invalid file path');
      }

      await writeFile(resolvedPath, buffer);

      const fileUrl = `/uploads/logos/${sanitizedFilename}`;

      return NextResponse.json({
        url: fileUrl,
        filename: sanitizedFilename,
        size: file.size,
        type: file.type
      });
    } catch (pathError) {
      return NextResponse.json(
        { error: 'Invalid file path' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Logo upload error:', sanitizeLog(error instanceof Error ? error.message : String(error)));
    return NextResponse.json(
      { 
        error: 'Failed to upload logo'
      },
      { status: 500 }
    );
  }
}