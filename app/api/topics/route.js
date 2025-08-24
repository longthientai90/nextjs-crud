// Imports

// Next.js imports
import { NextResponse } from 'next/server';

// Database imports
import connectMongoDB from '@/libs/mongodb';
import Topic from '@/models/topic';

// Authentication imports
import { withAuth } from '@/middleware/auth';

async function handlePOST(request, { user }) {
  const { title, description } = await request.json();
  await connectMongoDB();
  await Topic.create({ title, description });
  return NextResponse.json(
    { message: 'Topic created successfully' },
    { status: 201 }
  );
}

export const POST = withAuth(handlePOST);

async function handleGET(request, { user }) {
  await connectMongoDB();
  const topics = await Topic.find();
  return NextResponse.json({ topics });
}

export const GET = withAuth(handleGET);

async function handleDELETE(request, { user }) {
  const id = request.nextUrl.searchParams.get('id');
  await connectMongoDB();
  await Topic.findByIdAndDelete(id);
  return NextResponse.json(
    { message: 'Topic deleted successfully' },
    { status: 200 }
  );
}

export const DELETE = withAuth(handleDELETE);
