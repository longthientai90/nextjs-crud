// Imports
// Component imports
import TopicListClient from './TopicListClient';

// Database imports
import connectMongoDB from '@/libs/mongodb';
import Topic from '@/models/topic';

const getTopics = async () => {
  try {
    await connectMongoDB();
    const topics = await Topic.find().lean();
    
    // Convert MongoDB ObjectId to string for client-side usage
    const serializedTopics = topics.map(topic => ({
      ...topic,
      _id: topic._id.toString(),
      createdAt: topic.createdAt?.toISOString(),
      updatedAt: topic.updatedAt?.toISOString()
    }));
    
    return { topics: serializedTopics };
  } catch (error) {
    console.log('Error fetching topics: ', error);
    return { topics: [] };
  }
};

export default async function TopicList() {
  const { topics } = await getTopics();

  return <TopicListClient initialTopics={topics || []} />;
}
