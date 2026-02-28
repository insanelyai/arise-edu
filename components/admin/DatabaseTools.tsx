import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Database, CoinsIcon, Sparkles } from 'lucide-react';

const DatabaseTools = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosisData, setDiagnosisData] = useState<any>(null);
  const [operationResult, setOperationResult] = useState<any>(null);
  const { toast } = useToast();

  const runDiagnosis = async () => {
    setIsLoading(true);
    setDiagnosisData(null);
    setOperationResult(null);
    
    try {
      const response = await fetch('/api/database/optimize');
      
      if (!response.ok) {
        throw new Error('Failed to diagnose database');
      }
      
      const data = await response.json();
      setDiagnosisData(data);
      toast({
        title: 'Diagnosis Complete',
        description: 'Database diagnosis completed successfully.'
      });
    } catch (error) {
      console.error('Error running diagnosis:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to diagnose database. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const optimizeDatabase = async () => {
    setIsLoading(true);
    setOperationResult(null);
    
    try {
      const response = await fetch('/api/database/optimize', {
        method: 'POST'
      });
      
      if (!response.ok) {
        throw new Error('Failed to optimize database');
      }
      
      const data = await response.json();
      setOperationResult(data);
      toast({
        title: 'Database Optimized',
        description: 'Database optimization completed successfully.'
      });
    } catch (error) {
      console.error('Error optimizing database:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to optimize database. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fixCoinIssues = async () => {
    setIsLoading(true);
    setOperationResult(null);
    
    try {
      const response = await fetch('/api/database/fix-coins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });
      
      if (!response.ok) {
        throw new Error('Failed to fix coin issues');
      }
      
      const data = await response.json();
      setOperationResult(data);
      toast({
        title: 'Coins Fixed',
        description: 'User coin issues fixed successfully.'
      });
    } catch (error) {
      console.error('Error fixing coin issues:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to fix coin issues. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Database Management Tools
        </CardTitle>
        <CardDescription>
          Run database optimization tools to fix user accounts and coins
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button 
            onClick={runDiagnosis} 
            disabled={isLoading}
            variant="outline"
            className="flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
            Diagnose
          </Button>
          <Button 
            onClick={optimizeDatabase} 
            disabled={isLoading}
            variant="outline"
            className="flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Optimize Database
          </Button>
          <Button 
            onClick={fixCoinIssues} 
            disabled={isLoading}
            variant="outline"
            className="flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CoinsIcon className="h-4 w-4" />}
            Fix Coin Issues
          </Button>
        </div>
        
        {diagnosisData && (
          <div className="mt-6 rounded-lg border p-4 bg-slate-50">
            <h3 className="font-semibold mb-2">Diagnosis Results</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Collections:</strong> {diagnosisData.collections.join(', ')}</p>
              <p><strong>Users:</strong> {diagnosisData.counts.users}</p>
              {diagnosisData.counts.fourdev > 0 && (
                <p><strong>Users in fourdev:</strong> {diagnosisData.counts.fourdev}</p>
              )}
              <p><strong>User Stats:</strong> {diagnosisData.counts.userStats}</p>
              <div className="mt-2">
                <strong>Users Without Stats:</strong>
                <div className="text-xs mt-1">
                  {typeof diagnosisData.diagnostics.usersWithoutStats === 'string' 
                    ? diagnosisData.diagnostics.usersWithoutStats 
                    : diagnosisData.diagnostics.usersWithoutStats.map((user: any) => (
                        <div key={user.id} className="p-1">
                          {user.name} ({user.email})
                        </div>
                      ))
                  }
                </div>
              </div>
            </div>
          </div>
        )}
        
        {operationResult && (
          <div className="mt-6 rounded-lg border p-4 bg-slate-50">
            <h3 className="font-semibold mb-2">Operation Results</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Status:</strong> {operationResult.success ? 'Success' : 'Failed'}</p>
              <p><strong>Message:</strong> {operationResult.message}</p>
              
              {operationResult.results && (
                <div className="mt-2">
                  <p><strong>Details:</strong></p>
                  <ul className="list-disc list-inside pl-2">
                    {operationResult.results.migratedUsers !== undefined && (
                      <li>Migrated Users: {operationResult.results.migratedUsers}</li>
                    )}
                    {operationResult.results.createdStats !== undefined && (
                      <li>Created Stats: {operationResult.results.createdStats}</li>
                    )}
                    {operationResult.results.fixedStats !== undefined && (
                      <li>Fixed Stats: {operationResult.results.fixedStats}</li>
                    )}
                    {operationResult.results.fixedUsers !== undefined && (
                      <li>Fixed Users: {operationResult.results.fixedUsers}</li>
                    )}
                  </ul>
                  
                  {operationResult.results.errors && operationResult.results.errors.length > 0 && (
                    <div className="mt-2">
                      <p><strong>Errors ({operationResult.results.errors.length}):</strong></p>
                      <div className="text-xs mt-1 max-h-40 overflow-y-auto">
                        {operationResult.results.errors.map((err: any, idx: number) => (
                          <div key={idx} className="p-1 border-b">
                            {err.userId}: {err.error}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="text-xs text-slate-500">
        These tools should only be used by administrators. Database operations may take a while to complete.
      </CardFooter>
    </Card>
  );
};

export default DatabaseTools; 