import React, { useState } from 'react';
import { X, Check, Copy, Database, Terminal, Clock, CreditCard, ChevronRight, AlertCircle, HardDrive, ShoppingBag, Play, RefreshCw, Layers } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA, supabaseUrl } from '../lib/supabase';

interface SupabaseConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  isConnected: boolean | null;
  userEmail: string | null;
  userOrders: any[];
  loadingOrders: boolean;
}

export default function SupabaseConsoleModal({
  isOpen,
  onClose,
  isConnected,
  userEmail,
  userOrders,
  loadingOrders
}: SupabaseConsoleModalProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'status' | 'sql' | 'editor' | 'orders'>(userEmail ? 'orders' : 'status');
  
  // SQL Editor State
  const [customSql, setCustomSql] = useState('SELECT * FROM walkin_products;');
  const [queryResult, setQueryResult] = useState<any[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [queryLoading, setQueryLoading] = useState(false);

  // Auto-Migration Setup State
  const [dbUri, setDbUri] = useState('postgresql://postgres.ovoufoucevlamkgzbskc:[YOUR-PASSWORD]@aws-1-ap-south-1.pooler.supabase.com:6543/postgres');
  const [migrationStatus, setMigrationStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle');
  const [migrationError, setMigrationError] = useState<string | null>(null);

  const handleAutoMigrate = async () => {
    setMigrationStatus('running');
    setMigrationError(null);

    try {
      const response = await fetch('/api/supabase/migrate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          connectionUri: dbUri,
          sqlSchema: SUPABASE_SQL_SCHEMA
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to execute query schema.');
      }

      setMigrationStatus('success');
      // Success triggers page reload or alerts to reload so the app pulls updated database catalog
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      console.error('Migration failed:', err);
      setMigrationError(err.message || 'Could not connect to PostgreSQL server. Check database password.');
      setMigrationStatus('error');
    }
  };

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunQuery = async () => {
    setQueryLoading(true);
    setQueryError(null);
    setQueryResult(null);

    const cleanSql = customSql.trim().replace(/;$/, '').toLowerCase();

    try {
      if (cleanSql.includes('select * from walkin_products') || cleanSql.includes('select * from "walkin_products"')) {
        const { supabase } = await import('../lib/supabase');
        const { data, error } = await supabase.from('walkin_products').select('*');
        if (error) throw error;
        setQueryResult(data);
      } else if (cleanSql.includes('select * from walkin_orders') || cleanSql.includes('select * from "walkin_orders"')) {
        const { supabase } = await import('../lib/supabase');
        const { data, error } = await supabase.from('walkin_orders').select('*');
        if (error) throw error;
        setQueryResult(data);
      } else if (cleanSql.includes('select * from walkin_users') || cleanSql.includes('select * from "walkin_users"')) {
        const { supabase } = await import('../lib/supabase');
        const { data, error } = await supabase.from('walkin_users').select('*');
        if (error) throw error;
        setQueryResult(data);
      } else if (
        cleanSql.includes('create table') || 
        cleanSql.includes('insert into') || 
        cleanSql.includes('alter table') || 
        cleanSql.includes('drop table') ||
        cleanSql.includes('delete from') ||
        cleanSql.includes('update ')
      ) {
        setQueryError(
          'DDL / DML Write Statements (CREATE, ALTER, DROP, INSERT, DELETE, UPDATE) cannot be executed via the client-side REST endpoint due to public role security restrictions. Please run these queries directly in your official Supabase SQL Editor dashboard at: https://supabase.com/dashboard/project/ovoufoucevlamkgzbskc/sql/new'
        );
      } else {
        // Parse and try standard SELECT on tables
        const match = cleanSql.match(/from\s+([a-zA-Z0-9_"]+)/);
        if (match) {
          const tableName = match[1].replace(/"/g, '');
          const { supabase } = await import('../lib/supabase');
          const { data, error } = await supabase.from(tableName).select('*');
          if (error) throw error;
          setQueryResult(data);
        } else {
          setQueryError('SQL Statement syntax not fully recognized by this helper console. Try simple SELECT statements like "SELECT * FROM walkin_products;" to fetch live items.');
        }
      }
    } catch (err: any) {
      console.error('SQL Runner Exception:', err);
      setQueryError(err.message || 'Connection refused or Table not found. Paste and run the setup script in the "SQL Database Schema" tab first.');
    } finally {
      setQueryLoading(false);
    }
  };

  const handleSelectTemplate = (sql: string) => {
    setCustomSql(sql);
    setQueryResult(null);
    setQueryError(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop overlay */}
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0d14]/65 backdrop-blur-sm transition-opacity" 
          aria-hidden="true" 
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal Container */}
        <div className="inline-block align-middle bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full border border-[#eef1f6] animate-scale-in">
          
          {/* Header */}
          <div className="bg-[#0a0d14] px-6 py-5 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Database className="w-5 h-5 text-[#5848ff]" />
              <div>
                <h3 className="font-display text-base font-bold tracking-tight">
                  Supabase Integration Console
                </h3>
                <p className="text-[10px] text-slate-400 font-medium font-mono">
                  PROJECT ID: ovoufoucevlamkgzbskc
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation tabs */}
          <div className="border-b border-[#eef1f6] bg-slate-50 px-6 flex space-x-4 text-xs font-bold text-[#555a64] overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('status')}
              className={`py-3.5 border-b-2 transition-all flex-shrink-0 ${
                activeTab === 'status'
                  ? 'border-[#5848ff] text-[#0a0d14]'
                  : 'border-transparent hover:text-[#0a0d14]'
              }`}
            >
              Connection Status
            </button>
            <button
              onClick={() => setActiveTab('sql')}
              className={`py-3.5 border-b-2 transition-all flex-shrink-0 ${
                activeTab === 'sql'
                  ? 'border-[#5848ff] text-[#0a0d14]'
                  : 'border-transparent hover:text-[#0a0d14]'
              }`}
            >
              SQL Database Schema
            </button>
            <button
              onClick={() => setActiveTab('editor')}
              className={`py-3.5 border-b-2 transition-all flex-shrink-0 flex items-center gap-1.5 ${
                activeTab === 'editor'
                  ? 'border-[#5848ff] text-[#0a0d14]'
                  : 'border-transparent hover:text-[#0a0d14]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-indigo-500" />
              Interactive SQL Editor
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3.5 border-b-2 transition-all flex-shrink-0 flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'border-[#5848ff] text-[#0a0d14]'
                  : 'border-transparent hover:text-[#0a0d14]'
              }`}
            >
              Cloud Order History
              {userEmail && userOrders.length > 0 && (
                <span className="bg-[#5848ff] text-white text-[9px] px-1.5 py-0.5 rounded-full">
                  {userOrders.length}
                </span>
              )}
            </button>
          </div>

          {/* Content Area */}
          <div className="p-6">
            
            {/* TAB: Connection Status */}
            {activeTab === 'status' && (
              <div className="space-y-5">
                <div className="flex items-start gap-4 p-4 bg-slate-50 border border-[#eef1f6] rounded-2xl">
                  <div className={`p-3 rounded-xl ${isConnected ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                    <HardDrive className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[#0a0d14] mb-1">
                      {isConnected ? 'Fully Connected & Live' : 'Table Schema Setup Required'}
                    </h4>
                    <p className="text-xs text-[#8e95a5] leading-relaxed">
                      {isConnected 
                        ? 'The system successfully connected to your Supabase project. Live database records are active and synchronized for inventory catalog, user accounts, and esewa transactions!'
                        : 'Your Supabase client is initialized with credentials. However, the tables (walkin_products) have not been created yet. Please copy the DDL script from the "SQL Database Schema" tab to create them.'
                      }
                    </p>
                  </div>
                </div>

                {/* Connection Parameters List */}
                <div className="bg-white border border-[#eef1f6] rounded-2xl overflow-hidden text-xs">
                  <div className="px-4 py-3 bg-slate-50 border-b border-[#eef1f6] font-bold text-[#0a0d14]">
                    Supabase Project Details
                  </div>
                  <div className="divide-y divide-[#eef1f6] font-mono">
                    <div className="px-4 py-3 flex justify-between items-center">
                      <span className="font-sans font-semibold text-[#555a64]">Project Name</span>
                      <span className="text-[#0a0d14] font-medium">project for trial</span>
                    </div>
                    <div className="px-4 py-3 flex justify-between items-center">
                      <span className="font-sans font-semibold text-[#555a64]">Project ID</span>
                      <span className="text-[#0a0d14] font-medium">ovoufoucevlamkgzbskc</span>
                    </div>
                    <div className="px-4 py-3 flex justify-between items-center">
                      <span className="font-sans font-semibold text-[#555a64]">REST Data API Endpoint</span>
                      <span className="text-blue-600 font-medium break-all text-right max-w-xs">{supabaseUrl}/rest/v1/</span>
                    </div>
                    <div className="px-4 py-3 flex justify-between items-center">
                      <span className="font-sans font-semibold text-[#555a64]">Anonymous Key Role</span>
                      <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] px-2 py-0.5 rounded font-sans font-bold">anon public</span>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-[#8e95a5] flex items-start gap-2 pt-2">
                  <AlertCircle className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                  <p>All transactional orders made by customers via payment scanners are securely written to the Supabase database. Account signups are synchronized instantly too.</p>
                </div>
              </div>
            )}

            {/* TAB: SQL Schema */}
            {activeTab === 'sql' && (
              <div className="space-y-4">
                {/* Auto-Provisioning Panel */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-600">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-xs text-[#0a0d14]">
                        ⚡ Direct Auto-Provisioner (Recommended)
                      </h4>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Automatically create and seed all database tables directly in your Supabase project.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="supabase-connection-uri" className="block text-[10px] font-bold text-[#555a64] uppercase tracking-wider">
                      PostgreSQL Connection URI
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="supabase-connection-uri"
                        type="text"
                        value={dbUri}
                        onChange={(e) => setDbUri(e.target.value)}
                        placeholder="postgresql://postgres.ovoufoucevlamkgzbskc:password@aws-1-ap-south-1.pooler.supabase.com:6543/postgres"
                        className="flex-1 bg-white border border-[#eef1f6] rounded-xl px-3 py-2 text-xs font-mono text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        onClick={handleAutoMigrate}
                        disabled={migrationStatus === 'running'}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all duration-200 shadow-sm active:scale-98 flex items-center gap-1.5 flex-shrink-0"
                      >
                        {migrationStatus === 'running' ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Setting Up...</span>
                          </>
                        ) : (
                          <span>One-Click Setup</span>
                        )}
                      </button>
                    </div>
                    <p className="text-[9px] text-[#8e95a5]">
                      💡 Replace <code className="font-mono bg-slate-150 px-1 py-0.5 rounded text-indigo-600 font-bold">[YOUR-PASSWORD]</code> with your actual database password before running.
                    </p>
                  </div>

                  {/* Migration Response UI */}
                  {migrationStatus === 'success' && (
                    <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-xs text-emerald-800 flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block">Tables Created Successfully!</span>
                        The catalog database has been seeded with initial products. Page will reload in a moment to sync...
                      </div>
                    </div>
                  )}

                  {migrationStatus === 'error' && (
                    <div className="bg-red-50 border border-red-100 p-3 rounded-xl text-xs text-red-800 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block">Provisioning Failed:</span>
                        {migrationError}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-[#8e95a5] font-bold uppercase tracking-wider">Or Manual Setup</span>
                  <div className="flex-grow border-t border-slate-200"></div>
                </div>

                <div className="text-xs text-[#555a64] leading-relaxed">
                  Alternatively, copy the script below and run it inside your <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-[#5848ff] font-bold hover:underline">Supabase SQL Editor</a> dashboard.
                </div>

                {/* SQL Code Block */}
                <div className="relative rounded-2xl overflow-hidden border border-[#eef1f6] bg-slate-950 font-mono text-xs text-slate-300">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-[10px] text-slate-400 font-bold tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                      PROVISION_DATABASE.SQL
                    </span>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1 bg-white/10 hover:bg-white/15 px-2.5 py-1 rounded transition-colors text-white"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Script</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto max-h-64 scrollbar-thin text-slate-200">
                    <code>{SUPABASE_SQL_SCHEMA}</code>
                  </pre>
                </div>

                <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-[11px] text-amber-800 flex gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block mb-0.5">Setup Instruction:</span>
                    Go to your Supabase Dashboard &gt; SQL Editor &gt; New Query, paste this script, and click "Run". The store will instantly display and load live catalogs!
                  </div>
                </div>
              </div>
            )}

            {/* TAB: Interactive SQL Editor */}
            {activeTab === 'editor' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#555a64] font-semibold">Write and test your queries:</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleSelectTemplate('SELECT * FROM walkin_products;')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0a0d14] rounded font-mono text-[10px] font-bold"
                    >
                      walkin_products
                    </button>
                    <button
                      onClick={() => handleSelectTemplate('SELECT * FROM walkin_orders;')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0a0d14] rounded font-mono text-[10px] font-bold"
                    >
                      walkin_orders
                    </button>
                    <button
                      onClick={() => handleSelectTemplate('SELECT * FROM walkin_users;')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0a0d14] rounded font-mono text-[10px] font-bold"
                    >
                      walkin_users
                    </button>
                  </div>
                </div>

                {/* Editor Panel */}
                <div className="border border-[#eef1f6] rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-slate-400 font-mono text-[10px]">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                      SQL Editor Playground
                    </span>
                    <button
                      onClick={handleRunQuery}
                      disabled={queryLoading}
                      className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white font-bold px-3 py-1 rounded transition-colors"
                    >
                      {queryLoading ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>Running...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current" />
                          <span>Run Query</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    value={customSql}
                    onChange={(e) => setCustomSql(e.target.value)}
                    className="w-full h-24 bg-slate-950 text-slate-100 font-mono text-xs p-4 focus:outline-none focus:ring-0 resize-none"
                    placeholder="Enter SQL select statement here..."
                  />
                </div>

                {/* Results Panel */}
                <div className="border border-[#eef1f6] rounded-2xl overflow-hidden bg-slate-50 min-h-[140px]">
                  <div className="px-4 py-2 bg-slate-100 border-b border-[#eef1f6] text-[10px] font-bold text-[#555a64] flex justify-between items-center">
                    <span>QUERY RESULT LOGS</span>
                    {queryResult && (
                      <span className="text-emerald-600 font-bold text-[9px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        {queryResult.length} row(s) returned
                      </span>
                    )}
                  </div>
                  <div className="p-4 max-h-48 overflow-y-auto font-mono text-xs">
                    {queryLoading ? (
                      <div className="flex flex-col items-center justify-center py-6">
                        <RefreshCw className="w-5 h-5 text-indigo-500 animate-spin mb-1.5" />
                        <span className="text-slate-400 text-[11px]">Querying Supabase database tables...</span>
                      </div>
                    ) : queryError ? (
                      <div className="text-red-600 bg-red-50/50 border border-red-100 p-3 rounded-xl flex items-start gap-2 text-[11px] leading-relaxed">
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <span>{queryError}</span>
                      </div>
                    ) : queryResult ? (
                      queryResult.length === 0 ? (
                        <div className="text-slate-400 text-center py-8">
                          No rows returned. The table is currently empty.
                        </div>
                      ) : (
                        <pre className="text-slate-700 bg-white border border-[#eef1f6] p-3 rounded-xl overflow-x-auto text-[10px] max-h-40">
                          <code>{JSON.stringify(queryResult, null, 2)}</code>
                        </pre>
                      )
                    ) : (
                      <div className="text-slate-400 text-center py-8 text-[11px] font-sans">
                        Click "Run Query" or write standard SQL SELECT commands to explore live data instantly.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: Orders History */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                {!userEmail ? (
                  <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                    <ShoppingBag className="w-8 h-8 text-[#8e95a5] mx-auto mb-2.5" />
                    <p className="text-sm font-bold text-[#0a0d14] mb-1">Not Signed In</p>
                    <p className="text-xs text-[#8e95a5] max-w-xs mx-auto mb-4">
                      Please sign in with your email account to view your cloud-saved transaction and order histories.
                    </p>
                  </div>
                ) : loadingOrders ? (
                  <div className="text-center py-12">
                    <div className="animate-spin inline-block w-6 h-6 border-2 border-[#5848ff] border-t-transparent rounded-full mb-3" />
                    <p className="text-xs text-[#8e95a5]">Fetching orders from Supabase...</p>
                  </div>
                ) : userOrders.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                    <ShoppingBag className="w-8 h-8 text-[#8e95a5] mx-auto mb-2.5" />
                    <p className="text-sm font-bold text-[#0a0d14] mb-1">No Orders Found</p>
                    <p className="text-xs text-[#8e95a5] max-w-xs mx-auto">
                      No transaction records were found in the walkin_orders table for <span className="font-semibold text-slate-800">{userEmail}</span>. Purchase items using eSewa checkout to see them here!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    <p className="text-xs text-[#8e95a5] font-semibold">
                      Showing {userOrders.length} transaction(s) for <span className="text-[#0a0d14] font-bold">{userEmail}</span>:
                    </p>
                    
                    {userOrders.map((order, idx) => (
                      <div key={order.id || idx} className="bg-white border border-[#eef1f6] rounded-2xl p-4 shadow-sm hover:border-indigo-100 transition-colors">
                        <div className="flex justify-between items-start border-b border-slate-100 pb-2.5 mb-2.5 text-xs">
                          <div>
                            <span className="font-mono text-xs font-bold text-slate-800">{order.transaction_id}</span>
                            <span className="block text-[10px] text-[#8e95a5] mt-0.5">
                              {order.created_at ? new Date(order.created_at).toLocaleString() : 'Just now'}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-emerald-600">${Number(order.total_amount).toFixed(2)}</span>
                            <span className="block text-[9px] text-[#8e95a5] mt-0.5">{order.payment_method}</span>
                          </div>
                        </div>

                        {/* List items */}
                        <div className="space-y-1.5">
                          {Array.isArray(order.items) && order.items.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between items-center text-[11px] text-[#555a64]">
                              <span className="truncate max-w-xs font-medium">
                                {item.product?.name || 'Product'} <span className="text-slate-400">x{item.quantity}</span>
                              </span>
                              <span className="font-mono font-semibold">${Number(item.product?.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Footer Action */}
          <div className="bg-slate-50 border-t border-[#eef1f6] px-6 py-4 flex justify-between items-center">
            <span className="text-[10px] text-[#8e95a5] font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              Direct Supabase Link Active
            </span>
            <button
              onClick={onClose}
              className="bg-[#0a0d14] hover:bg-[#1a202c] text-white text-xs font-bold px-4 py-2.5 rounded-full transition-colors"
            >
              Close Console
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
