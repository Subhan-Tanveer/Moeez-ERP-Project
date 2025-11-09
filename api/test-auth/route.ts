import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/utils/auth';

export async function GET(request: NextRequest): Promise<NextResponse> {
  // Only allow in development environment
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      { error: 'Not found' },
      { status: 404 }
    );
  }
  
  try {
    const user = await getUserFromRequest(request);
    
    return NextResponse.json({
      success: true,
      user,
      nodeEnv: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  } catch (error: unknown) {
    return NextResponse.json({
      success: false,
      error: 'Authentication failed',
      nodeEnv: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }, { status: 401 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  // Only allow in development environment
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      { error: 'Not found' },
      { status: 404 }
    );
  }
  
  try {
    const body = await request.json();
    
    return NextResponse.json({
      success: true,
      echo: body,
      nodeEnv: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  } catch (error: unknown) {
    return NextResponse.json({
      success: false,
      error: 'Request failed',
      nodeEnv: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}