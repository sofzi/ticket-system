import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const authToken = request.cookies.get('auth_token');
  
  if (!authToken) {
    return NextResponse.json({ token: null }, { status: 401 });
  }
  
  return NextResponse.json({ token: authToken.value });
}
