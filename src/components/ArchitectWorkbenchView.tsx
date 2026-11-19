import React, { useState } from 'react';
import {
  FileCode2,
  Code2,
  Terminal,
  MessageSquare,
  Layers,
  FileText,
  Database,
  Shield,
  Copy,
  Check,
  Send,
} from 'lucide-react';
import {
  PRISMA_SCHEMA_CODE,
  TYPESCRIPT_INTERFACES_CODE,
  API_ENDPOINTS_CODE,
  SOCKET_IO_SERVER_CODE,
  POSTGRESQL_DDL_SQL,
} from '../data/schemaDocs';
import { useAppStore } from '../store/useAppStore';

type ArchitectTab =
  | 'prisma'
  | 'typescript'
  | 'api-endpoints'
  | 'socket-io'
  | 'erd'
  | 'sql'
  | 'live-db'
  | 'rationale';

export const ArchitectWorkbenchView: React.FC = () => {
  const [architectTab, setArchitectTab] = useState<ArchitectTab>('prisma');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const currentUser = useAppStore((state) => state.currentUser);
  const accessToken = useAppStore((state) => state.accessToken);
  const bookingsSummary = useAppStore((state) => state.bookingsSummary);
  const messages = useAppStore((state) => state.messages);
  const jobs = useAppStore((state) => state.jobs);

  // Copy helper
  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // API Tester Playground State
  const [apiEndpoint, setApiEndpoint] = useState<
    'bookings-create' | 'bookings-user' | 'jobs-referral' | 'jobs-get' | 'reviews-create'
  >('bookings-create');
  const [apiPayload, setApiPayload] = useState<string>(
    JSON.stringify(
      {
        slotId: 'slot-2',
        topic: 'Post-Grad Strategies',
        agendaText:
          'Discussion on transitioning from computer science graduate to full-time distributed backend engineer.',
      },
      null,
      2
    )
  );
  const [apiTestResponse, setApiTestResponse] = useState<any>(null);
  const [apiTestStatus, setApiTestStatus] = useState<number | null>(null);
  const [apiLoading, setApiLoading] = useState<boolean>(false);

  // WebSocket Live Tester State
  const [socketPeerTyping, setSocketPeerTyping] = useState<boolean>(false);
  const [socketLogs, setSocketLogs] = useState<
    Array<{ id: string; time: string; type: 'sent' | 'received' | 'system'; text: string }>
  >([
    {
      id: 'log-1',
      time: '12:00:01',
      type: 'system',
      text: 'Authenticated handshake verified with JWT. Joined private room: user:u-alex-student',
    },
    {
      id: 'log-2',
      time: '12:00:02',
      type: 'received',
      text: "Asif Ahmed: 'Hi Alex! Looking forward to reviewing your cloud architecture.'",
    },
  ]);
  const [socketSendInput, setSocketSendInput] = useState<string>(
    'Can you explain how we manage database connection pooling under high peak traffic?'
  );

  // Execute Real API Request against server
  const handleExecuteApiTest = async () => {
    setApiLoading(true);
    setApiTestResponse(null);
    setApiTestStatus(null);

    try {
      let url = '/api/bookings/create';
      let method = 'POST';
      let body: any = undefined;

      if (apiEndpoint === 'bookings-create') {
        url = '/api/bookings/create';
        method = 'POST';
        body = JSON.parse(apiPayload);
      } else if (apiEndpoint === 'bookings-user') {
        url = '/api/bookings/user';
        method = 'GET';
      } else if (apiEndpoint === 'jobs-referral') {
        url = '/api/jobs/referral';
        method = 'POST';
        body = JSON.parse(apiPayload);
      } else if (apiEndpoint === 'jobs-get') {
        url = '/api/jobs?search=Cloud';
        method = 'GET';
      } else if (apiEndpoint === 'reviews-create') {
        url = '/api/reviews';
        method = 'POST';
        body = JSON.parse(apiPayload);
      } else if ((apiEndpoint as string) === 'profile-update') {
        url = '/api/users/profile';
        method = 'PATCH';
        body = JSON.parse(apiPayload);
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          'x-dev-user': JSON.stringify(currentUser || {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      setApiTestStatus(res.status);
      const data = await res.json();
      setApiTestResponse(data);
    } catch (err: any) {
      setApiTestStatus(500);
      setApiTestResponse({ error: err.message || 'Network request failed' });
    } finally {
      setApiLoading(false);
    }
  };

  // Simulate Socket event emission
  const handleEmitSocketMessage = () => {
    if (!socketSendInput.trim()) return;
    const time = new Date().toLocaleTimeString();
    const newLog = {
      id: `sock-${Date.now()}`,
      time,
      type: 'sent' as const,
      text: `Sent to user:u-asif-mentor: "${socketSendInput}" (Saved to DB)`,
    };
    setSocketLogs((prev) => [newLog, ...prev]);

    // Simulate real-time ACK and delivery receipt
    setTimeout(() => {
      setSocketLogs((prev) => [
        {
          id: `sock-ack-${Date.now()}`,
          time: new Date().toLocaleTimeString(),
          type: 'system' as const,
          text: 'ACK received: status_update → DELIVERED in room user:u-asif-mentor',
        },
        ...prev,
      ]);
    }, 400);

    // Simulate typing response
    setTimeout(() => {
      setSocketPeerTyping(true);
      setTimeout(() => {
        setSocketPeerTyping(false);
        setSocketLogs((prev) => [
          {
            id: `sock-resp-${Date.now()}`,
            time: new Date().toLocaleTimeString(),
            type: 'received' as const,
            text: 'Asif Ahmed: "Great question! We use PgBouncer in transaction pooling mode."',
          },
          ...prev,
        ]);
      }, 2000);
    }, 1200);

    setSocketSendInput('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Architectural Header */}
      <div className="bg-gradient-to-r from-[#1a365d] to-[#0f172a] text-white p-6 sm:p-8 rounded-2xl shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-2.5 py-1 bg-blue-500/30 text-blue-200 text-xs font-mono font-bold rounded-md border border-blue-400/30">
              PostgreSQL 16
            </span>
            <span className="px-2.5 py-1 bg-emerald-500/30 text-emerald-200 text-xs font-mono font-bold rounded-md border border-emerald-400/30">
              Prisma ORM v5+
            </span>
            <span className="px-2.5 py-1 bg-purple-500/30 text-purple-200 text-xs font-mono font-bold rounded-md border border-purple-400/30">
              TypeScript 5.x
            </span>
          </div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            AlumniConnect Backend Architecture Specification
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed">
            Enterprise-grade schema design for normalized relational entities: Users, MentorshipSlots, Bookings, Messages, JobPosts, ReferralApplications, and SessionReviews with strict referential integrity, cascading rules, and performant B-Tree indexes.
          </p>
        </div>
      </div>

      {/* Subnavigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'prisma', label: 'schema.prisma', icon: FileCode2 },
          { id: 'typescript', label: 'TypeScript Types', icon: Code2 },
          { id: 'api-endpoints', label: 'REST API Handlers & Zod', icon: Terminal },
          { id: 'socket-io', label: 'Socket.io Server (WebSocket)', icon: MessageSquare },
          { id: 'erd', label: 'Entity Relationship Diagram', icon: Layers },
          { id: 'sql', label: 'PostgreSQL DDL', icon: FileText },
          { id: 'live-db', label: 'Live Database Inspector', icon: Database },
          { id: 'rationale', label: 'Architectural Rationale', icon: Shield },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = architectTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setArchitectTab(tab.id as ArchitectTab)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#1a365d] text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PRISMA SCHEMA */}
      {architectTab === 'prisma' && (
        <div className="bg-[#0f172a] text-slate-100 rounded-2xl p-6 font-mono text-xs shadow-sm relative">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-slate-400">
              <FileCode2 className="w-4 h-4 text-blue-400" />
              <span>prisma/schema.prisma</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                7 Models • 4 Enums
              </span>
            </div>
            <button
              onClick={() => copyToClipboard(PRISMA_SCHEMA_CODE, 'prisma')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition cursor-pointer"
            >
              {copiedKey === 'prisma' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy schema.prisma</span>
                </>
              )}
            </button>
          </div>

          <pre className="overflow-x-auto leading-relaxed text-slate-300">{PRISMA_SCHEMA_CODE}</pre>
        </div>
      )}

      {/* TAB 2: TYPESCRIPT TYPES */}
      {architectTab === 'typescript' && (
        <div className="bg-[#0f172a] text-slate-100 rounded-2xl p-6 font-mono text-xs shadow-sm relative">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-slate-400">
              <Code2 className="w-4 h-4 text-purple-400" />
              <span>src/types/schema.ts</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                Models + DTOs + Relations
              </span>
            </div>
            <button
              onClick={() => copyToClipboard(TYPESCRIPT_INTERFACES_CODE, 'ts')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition cursor-pointer"
            >
              {copiedKey === 'ts' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy TypeScript Types</span>
                </>
              )}
            </button>
          </div>

          <pre className="overflow-x-auto leading-relaxed text-slate-300">{TYPESCRIPT_INTERFACES_CODE}</pre>
        </div>
      )}

      {/* TAB 3: REST API ENDPOINTS & ZOD VALIDATION */}
      {architectTab === 'api-endpoints' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-600" />
                  <span>Interactive REST API Runner &amp; Zod Inspector</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Test live HTTP endpoints with Zod validation, role check middlewares, and transaction semantics.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Authenticated As:</span>
                <span className="px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs font-mono font-bold">
                  {currentUser?.name || 'Guest'} ({currentUser?.role || 'STUDENT'})
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {[
                {
                  id: 'bookings-create',
                  label: 'POST /api/bookings/create',
                  defaultPayload: {
                    slotId: 'slot-2',
                    topic: 'Post-Grad Strategies',
                    agendaText:
                      'Discussion on transitioning from computer science graduate to full-time distributed backend engineer.',
                  },
                },
                {
                  id: 'bookings-user',
                  label: 'GET /api/bookings/user',
                  defaultPayload: null,
                },
                {
                  id: 'jobs-referral',
                  label: 'POST /api/jobs/referral',
                  defaultPayload: {
                    jobId: 'job-1',
                    coverNote:
                      'I have 2+ years of experience with Go, Docker, and PostgreSQL and would love to contribute to Cloud Infra.',
                    resumeUrl: 'https://alumniconnect.storage/resumes/Alex_Chen_Resume.pdf',
                  },
                },
                {
                  id: 'jobs-get',
                  label: 'GET /api/jobs?search=Cloud',
                  defaultPayload: null,
                },
                {
                  id: 'reviews-create',
                  label: 'POST /api/reviews',
                  defaultPayload: {
                    bookingId: 'bk-completed-3',
                    rating: 5,
                    reviewText: 'Remarkable mentor session with Dr. Ridoy! Very clear architectural advice.',
                  },
                },
                {
                  id: 'profile-update',
                  label: 'PATCH /api/users/profile',
                  defaultPayload: {
                    title: 'Distributed Systems & Cloud Engineer',
                    company: 'Google Alumni Network',
                    bio: 'Passionate about high-throughput distributed databases, microservices, and mentorship.',
                    tags: ['POSTGRESQL', 'GO', 'DISTRIBUTED SYSTEMS', 'KUBERNETES'],
                  },
                },
              ].map((ep) => (
                <button
                  key={ep.id}
                  onClick={() => {
                    setApiEndpoint(ep.id as any);
                    if (ep.defaultPayload) {
                      setApiPayload(JSON.stringify(ep.defaultPayload, null, 2));
                    } else {
                      setApiPayload('');
                    }
                    setApiTestResponse(null);
                    setApiTestStatus(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    apiEndpoint === ep.id
                      ? 'bg-[#1a365d] text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {ep.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Request Body (JSON)</span>
                  {apiPayload && (
                    <button
                      onClick={() => {
                        setApiPayload(JSON.stringify({ slotId: 'invalid-id', topic: 'hi' }, null, 2));
                      }}
                      className="text-[11px] text-amber-600 hover:underline cursor-pointer"
                    >
                      ⚡ Inject Invalid Payload (Test Zod Error)
                    </button>
                  )}
                </div>
                <textarea
                  rows={7}
                  value={apiPayload}
                  onChange={(e) => setApiPayload(e.target.value)}
                  disabled={!apiPayload}
                  placeholder={apiPayload ? '' : 'No body required for GET request.'}
                  className="w-full font-mono text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
                />
                <button
                  onClick={handleExecuteApiTest}
                  disabled={apiLoading}
                  className="w-full py-2.5 px-4 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  {apiLoading ? (
                    <span>Executing Request...</span>
                  ) : (
                    <>
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Send Live API Request</span>
                    </>
                  )}
                </button>
              </div>

              <div className="lg:col-span-6 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Server Response</span>
                  {apiTestStatus && (
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                        apiTestStatus >= 200 && apiTestStatus < 300
                          ? 'bg-emerald-100 text-emerald-800'
                          : apiTestStatus === 400
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      HTTP {apiTestStatus}
                    </span>
                  )}
                </div>
                <div className="w-full h-[180px] p-3 rounded-xl border border-slate-200 bg-[#0f172a] text-slate-200 font-mono text-xs overflow-y-auto">
                  {apiTestResponse ? (
                    <pre className="text-[11px] leading-relaxed">
                      {JSON.stringify(apiTestResponse, null, 2)}
                    </pre>
                  ) : (
                    <span className="text-slate-500 italic">
                      Click 'Send Live API Request' to invoke the Express handler and view the real response payload.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0f172a] text-slate-100 rounded-2xl p-6 font-mono text-xs shadow-sm relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>src/server/routes.ts &amp; controllers</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  Express + Zod + RBAC Middleware
                </span>
              </div>
              <button
                onClick={() => copyToClipboard(API_ENDPOINTS_CODE, 'api')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition cursor-pointer"
              >
                {copiedKey === 'api' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy API Handlers</span>
                  </>
                )}
              </button>
            </div>

            <pre className="overflow-x-auto leading-relaxed text-slate-300">{API_ENDPOINTS_CODE}</pre>
          </div>
        </div>
      )}

      {/* TAB 4: SOCKET.IO WEBSOCKET SERVER */}
      {architectTab === 'socket-io' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  <span>Socket.io 1-on-1 Real-Time Messaging Engine</span>
                </h3>
                <p className="text-xs text-slate-500">
                  JWT handshake authentication, private rooms (<code className="bg-slate-100 px-1 rounded">user:&lt;id&gt;</code>), message persistence, and live delivery receipts.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-mono font-bold text-slate-700">Socket Status: CONNECTED</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-3">
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs space-y-1">
                  <strong className="text-blue-900 block font-mono">1. Authenticated Room</strong>
                  <p className="text-slate-600">
                    Socket connected for <span className="font-semibold text-slate-800">Alex</span> and joined private room <code className="font-mono text-blue-800 bg-blue-100/70 px-1 rounded">user:u-alex-student</code>.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Emit 'send_message' Event
                  </label>
                  <input
                    type="text"
                    value={socketSendInput}
                    onChange={(e) => setSocketSendInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleEmitSocketMessage()}
                    placeholder="Type a real-time message..."
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleEmitSocketMessage}
                    className="flex-1 py-2 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Emit send_message</span>
                  </button>
                  <button
                    onClick={() => {
                      setSocketLogs((prev) => [
                        {
                          id: `sock-type-${Date.now()}`,
                          time: new Date().toLocaleTimeString(),
                          type: 'system',
                          text: 'Emitted typing_start to room user:u-asif-mentor',
                        },
                        ...prev,
                      ]);
                    }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Trigger Typing
                  </button>
                </div>

                {socketPeerTyping && (
                  <div className="text-xs text-blue-600 font-medium flex items-center gap-1 animate-pulse">
                    <span>Asif Ahmed is typing...</span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Live WebSocket Event Stream</span>
                  <button
                    onClick={() => setSocketLogs([])}
                    className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Clear Stream
                  </button>
                </div>

                <div className="h-[200px] overflow-y-auto bg-[#0f172a] text-slate-300 p-3 rounded-xl border border-slate-800 font-mono text-[11px] space-y-1.5">
                  {socketLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-slate-500 text-[10px]">{log.time}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                          log.type === 'sent'
                            ? 'bg-blue-900 text-blue-200'
                            : log.type === 'received'
                            ? 'bg-emerald-900 text-emerald-200'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {log.type}
                      </span>
                      <span
                        className={
                          log.type === 'received'
                            ? 'text-emerald-300'
                            : log.type === 'sent'
                            ? 'text-blue-300'
                            : 'text-slate-400'
                        }
                      >
                        {log.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0f172a] text-slate-100 rounded-2xl p-6 font-mono text-xs shadow-sm relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2 text-slate-400">
                <MessageSquare className="w-4 h-4 text-blue-400" />
                <span>src/server/socket.ts</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  TypeScript • Socket.io v4
                </span>
              </div>
              <button
                onClick={() => copyToClipboard(SOCKET_IO_SERVER_CODE, 'socket')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition cursor-pointer"
              >
                {copiedKey === 'socket' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Socket.io Server</span>
                  </>
                )}
              </button>
            </div>

            <pre className="overflow-x-auto leading-relaxed text-slate-300">{SOCKET_IO_SERVER_CODE}</pre>
          </div>
        </div>
      )}

      {/* TAB 5: ER DIAGRAM */}
      {architectTab === 'erd' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-bold text-base text-slate-900 mb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>Relational Entity Mapping &amp; Constraints Graph</span>
          </h3>
          <p className="text-xs text-slate-500 mb-6">
            Foreign key links, cardinalities, on-delete cascade policies, and compound uniqueness constraints.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              <div className="bg-[#1a365d] text-white px-4 py-2 font-mono text-xs font-bold flex justify-between">
                <span>User</span>
                <span className="text-blue-200 text-[10px]">@@map("users")</span>
              </div>
              <div className="p-3 font-mono text-[11px] space-y-1 divide-y divide-slate-100">
                <div className="text-amber-700 font-bold">id: String @id [UUID]</div>
                <div>email: String @unique</div>
                <div>name: String</div>
                <div>role: Role [STUDENT|ALUMNI|ADMIN]</div>
                <div>bio: String? @db.Text</div>
                <div>company: String?</div>
                <div>title: String?</div>
                <div>tags: String[] [PG Array]</div>
                <div>avatar: String?</div>
                <div className="pt-2 text-slate-400 text-[10px]">
                  Relations: 1:N Slots, 1:N Bookings, 1:N Messages, 1:N JobPosts
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              <div className="bg-blue-900 text-white px-4 py-2 font-mono text-xs font-bold flex justify-between">
                <span>MentorshipSlot</span>
                <span className="text-blue-200 text-[10px]">@@map("mentorship_slots")</span>
              </div>
              <div className="p-3 font-mono text-[11px] space-y-1 divide-y divide-slate-100">
                <div className="text-amber-700 font-bold">id: String @id [UUID]</div>
                <div className="text-blue-700">mentorId: String [FK → User.id]</div>
                <div>startTime: DateTime</div>
                <div>endTime: DateTime</div>
                <div>status: SlotStatus [AVAILABLE|BOOKED]</div>
                <div>topic: String</div>
                <div className="pt-2 text-slate-400 text-[10px]">
                  Relations: 1:1 with Booking | Index: (status, startTime)
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              <div className="bg-indigo-900 text-white px-4 py-2 font-mono text-xs font-bold flex justify-between">
                <span>Booking</span>
                <span className="text-indigo-200 text-[10px]">@@map("bookings")</span>
              </div>
              <div className="p-3 font-mono text-[11px] space-y-1 divide-y divide-slate-100">
                <div className="text-amber-700 font-bold">id: String @id [UUID]</div>
                <div className="text-purple-700 font-bold">slotId: String @unique [FK → Slot.id]</div>
                <div className="text-blue-700">menteeId: String [FK → User.id]</div>
                <div>topic: String</div>
                <div>agendaText: String @db.Text</div>
                <div>status: BookingStatus</div>
                <div>meetingUrl: String?</div>
                <div className="pt-2 text-slate-400 text-[10px]">
                  Relations: 1:1 with SessionReview | ON DELETE RESTRICT on Slot
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              <div className="bg-slate-800 text-white px-4 py-2 font-mono text-xs font-bold flex justify-between">
                <span>Message</span>
                <span className="text-slate-300 text-[10px]">@@map("messages")</span>
              </div>
              <div className="p-3 font-mono text-[11px] space-y-1 divide-y divide-slate-100">
                <div className="text-amber-700 font-bold">id: String @id [UUID]</div>
                <div className="text-blue-700">senderId: String [FK → User.id]</div>
                <div className="text-blue-700">receiverId: String [FK → User.id]</div>
                <div>content: String @db.Text</div>
                <div>isRead: Boolean @default(false)</div>
                <div className="pt-2 text-slate-400 text-[10px]">
                  Indexes: (senderId, receiverId), (receiverId, isRead)
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              <div className="bg-emerald-900 text-white px-4 py-2 font-mono text-xs font-bold flex justify-between">
                <span>JobPost</span>
                <span className="text-emerald-200 text-[10px]">@@map("job_posts")</span>
              </div>
              <div className="p-3 font-mono text-[11px] space-y-1 divide-y divide-slate-100">
                <div className="text-amber-700 font-bold">id: String @id [UUID]</div>
                <div className="text-blue-700">posterId: String [FK → User.id]</div>
                <div>title: String</div>
                <div>company: String</div>
                <div>description: String @db.Text</div>
                <div>maxReferrals: Int</div>
                <div>remainingReferrals: Int</div>
                <div>deadline: DateTime</div>
                <div className="pt-2 text-slate-400 text-[10px]">Relations: 1:N with ReferralApplication</div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              <div className="bg-teal-900 text-white px-4 py-2 font-mono text-xs font-bold flex justify-between">
                <span>ReferralApplication</span>
                <span className="text-teal-200 text-[10px]">@@map("referral_applications")</span>
              </div>
              <div className="p-3 font-mono text-[11px] space-y-1 divide-y divide-slate-100">
                <div className="text-amber-700 font-bold">id: String @id [UUID]</div>
                <div className="text-emerald-700">jobId: String [FK → JobPost.id]</div>
                <div className="text-blue-700">applicantId: String [FK → User.id]</div>
                <div>coverNote: String @db.Text</div>
                <div>resumeUrl: String</div>
                <div>status: ApplicationStatus</div>
                <div className="pt-2 text-rose-700 font-bold text-[10px]">
                  Constraint: @@unique([jobId, applicantId])
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: POSTGRESQL DDL */}
      {architectTab === 'sql' && (
        <div className="bg-[#0f172a] text-slate-100 rounded-2xl p-6 font-mono text-xs shadow-sm relative">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2 text-slate-400">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>PostgreSQL Production DDL Script</span>
            </div>
            <button
              onClick={() => copyToClipboard(POSTGRESQL_DDL_SQL, 'sql')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition cursor-pointer"
            >
              {copiedKey === 'sql' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL DDL</span>
                </>
              )}
            </button>
          </div>

          <pre className="overflow-x-auto leading-relaxed text-emerald-300">{POSTGRESQL_DDL_SQL}</pre>
        </div>
      )}

      {/* TAB 7: LIVE DB INSPECTOR */}
      {architectTab === 'live-db' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" />
              <span>Live Database State (Zustand + Server Synchronized)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Mutations from booking sessions, sending chats, or requesting referrals update these records reactively.
            </p>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-700 uppercase font-mono block mb-2">
              Table: bookings ({bookingsSummary.total} rows)
            </span>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="p-2.5">id</th>
                    <th className="p-2.5">slotId</th>
                    <th className="p-2.5">menteeId</th>
                    <th className="p-2.5">topic</th>
                    <th className="p-2.5">status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...bookingsSummary.upcoming, ...bookingsSummary.pending, ...bookingsSummary.past].map(
                    (b) => (
                      <tr key={b.id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 text-blue-700 font-bold">{b.id}</td>
                        <td className="p-2.5">{b.slotId}</td>
                        <td className="p-2.5">{b.menteeId}</td>
                        <td className="p-2.5 font-sans">{b.topic}</td>
                        <td className="p-2.5 font-bold text-[10px]">{b.status}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: ARCHITECTURAL RATIONALE */}
      {architectTab === 'rationale' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 text-slate-800 shadow-xs">
          <h3 className="font-serif-display text-xl font-bold text-slate-900">
            Senior Backend Architect: Design Decisions &amp; Trade-offs
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2">
              <strong className="text-sm font-bold text-[#1a365d] block">
                1. Slot Concurrency &amp; Double-Booking Prevention
              </strong>
              <p className="text-slate-600">
                <code>Booking.slotId</code> is marked <code>@unique</code> in Prisma and maps to a PostgreSQL unique index. When combined with database transactions (<code>prisma.$transaction</code>), two students cannot concurrently book the same slot.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 space-y-2">
              <strong className="text-sm font-bold text-purple-900 block">
                2. Duplicate Referral Spam Protection
              </strong>
              <p className="text-slate-600">
                The compound constraint <code>@@unique([jobId, applicantId])</code> enforces that an applicant can only apply once per job opening at the database level, preventing multiple submissions or race conditions.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-2">
              <strong className="text-sm font-bold text-emerald-900 block">
                3. Chat &amp; Messaging Query Performance
              </strong>
              <p className="text-slate-600">
                Compound B-tree indexes <code>@@index([senderId, receiverId])</code> and <code>@@index([receiverId, isRead])</code> allow instant conversation history retrieval and unread count badges without full table scans.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 space-y-2">
              <strong className="text-sm font-bold text-amber-900 block">
                4. Real-Time Socket.io Private Room Architecture
              </strong>
              <p className="text-slate-600">
                Instead of broadcasting all messages to a global namespace, clients authenticate during the WebSocket handshake and join isolated rooms (<code>user:&lt;userId&gt;</code>). Messages are routed only to the target recipient.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
