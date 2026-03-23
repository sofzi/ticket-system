'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Comment {
  id: number;
  text: string;
  author: {
    username: string;
    role: string;
  };
  created_at: string;
}

interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_by: {
    username: string;
    role: string;
  };
  assigned_to: {
    username: string;
    role: string;
  } | null;
  created_at: string;
  comments: Comment[];
}

export default function TicketDetailPage() {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const params = useParams();
  const ticketId = params.id;

  const fetchToken = async () => {
    const tokenResponse = await fetch('/api/auth/check');
    const tokenData = await tokenResponse.json();
    return tokenData.token;
  };

  const fetchTicket = async () => {
    const token = await fetchToken();
    if (!token) {
      router.push('/login');
      return;
    }

    const ticketResponse = await fetch(`http://localhost:8000/api/tickets/${ticketId}/`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (ticketResponse.ok) {
      const ticketData = await ticketResponse.json();
      setTicket(ticketData);
    } else {
      alert('Failed to load ticket');
      router.push('/dashboard');
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchTicket();
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [ticketId, router]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const token = await fetchToken();
      if (!token) return;

      const response = await fetch(`http://localhost:8000/api/tickets/${ticketId}/comments/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ text: newComment }),
      });

      if (response.ok) {
        setNewComment('');
        await fetchTicket();
      } else {
        alert('Failed to add comment');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Ticket not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 hover:text-gray-900 mr-4"
              >
                ← Back
              </button>
              <h1 className="text-xl font-bold text-gray-800">Ticket #{ticket.id}</h1>
            </div>
            <div className="flex items-center">
              <button
                onClick={handleLogout}
                className="text-gray-600 hover:text-gray-900"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Ticket Details */}
          <div className="bg-white rounded-lg shadow px-5 py-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{ticket.title}</h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <span className="text-gray-500 text-sm">Status:</span>
                <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                  ${ticket.status === 'OPEN' ? 'bg-green-100 text-green-800' : 
                    ticket.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800' :
                    ticket.status === 'RESOLVED' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'}`}>
                  {ticket.status}
                </span>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Priority:</span>
                <span className="ml-2 font-medium">{ticket.priority}</span>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Created by:</span>
                <span className="ml-2 font-medium">{ticket.created_by.username}</span>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Assigned to:</span>
                <span className="ml-2 font-medium">{ticket.assigned_to?.username || 'Unassigned'}</span>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-gray-500 text-sm mb-2">Description</h3>
              <p className="text-gray-900 whitespace-pre-wrap">{ticket.description}</p>
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-white rounded-lg shadow px-5 py-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Comments</h3>
            
            {/* Comment List */}
            {ticket.comments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No comments yet</p>
            ) : (
              <div className="space-y-4 mb-6">
                {ticket.comments.map((comment) => (
                  <div key={comment.id} className="border-b pb-4">
                    <div className="flex items-center mb-2">
                      <span className="font-medium text-gray-900">{comment.author.username}</span>
                      <span className="ml-2 text-xs text-gray-500">
                        ({comment.author.role})
                      </span>
                      <span className="ml-auto text-xs text-gray-500">
                        {new Date(comment.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{comment.text}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="comment">
                  Add a comment
                </label>
                <textarea
                  id="comment"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-24"
                  placeholder="Write your comment here..."
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
              >
                {submitting ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
