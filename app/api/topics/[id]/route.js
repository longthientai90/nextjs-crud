// Imports

// Next.js imports
import { NextResponse } from 'next/server';

// Database imports
import connectMongoDB from '@/libs/mongodb';
import Topic from '@/models/topic';

// Authentication imports
import { withAuth } from '@/middleware/auth';

async function handlePUT(request, { params, user }) {
  const { id } = params;
  const { newTitle: title, newDescription: description } = await request.json();
  await connectMongoDB();
  await Topic.findByIdAndUpdate(id, { title, description });
  return NextResponse.json(
    { message: 'Topic updated successfully' },
    { status: 200 }
  );
}

export const PUT = withAuth(handlePUT);

async function handleGET(request, { params, user }) {
  const { id } = params;
  await connectMongoDB();
  const topic = await Topic.findOne({ _id: id });
  return NextResponse.json({ topic }, { status: 200 });
}

export const GET = withAuth(handleGET);
