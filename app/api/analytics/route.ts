// app/api/analytics/route.ts
import { NextResponse } from 'next/server';
import { firestoreAdmin } from '@/lib/firebaseAdmin'; // <-- Using your existing file!

export async function POST(request: Request) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { deviceType, action } = body;

    // Vercel headers for location
    const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
    const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
    const ip = request.headers.get('x-forwarded-for') || 'Unknown';

    // Using your existing firestoreAdmin to bypass security rules securely on the server
    const visitRef = firestoreAdmin.collection('analytics_visits').doc();
    await visitRef.set({
      id: visitRef.id,
      timestamp: new Date().toISOString(),
      deviceType: deviceType || 'Unknown',
      action: action || 'page_load', 
      location: { country, city },
      ip: ip.split(',')[0].trim(),
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Analytics API POST] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}