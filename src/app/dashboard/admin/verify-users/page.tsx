
'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface RawUser {
  id: string;
  [key: string]: any;
}

export default function VerifyUsersPage() {
  const firestore = useFirestore();
  const [users, setUsers] = useState<RawUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    if (!firestore) return;
    setLoading(true);
    setError(null);
    try {
      const usersCollection = collection(firestore, 'users');
      const querySnapshot = await getDocs(usersCollection);
      const usersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(usersData);
    } catch (e: any) {
      console.error("Error fetching raw user data:", e);
      setError(e.message || 'Ocurrió un error al cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [firestore]);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle>Verificar Usuarios (Datos Crudos)</CardTitle>
                <CardDescription>
                Esta tabla muestra los datos exactos de la colección `/users` en Firestore para depuración.
                </CardDescription>
            </div>
            <Button onClick={fetchUsers} disabled={loading} variant="outline" size="sm">
                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Actualizar
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error de Carga</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID del Documento (Auth UID)</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>ID en campo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  Cargando datos...
                </TableCell>
              </TableRow>
            ) : users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-mono">{user.id}</TableCell>
                  <TableCell>{user.name || 'N/A'}</TableCell>
                  <TableCell>{user.email || 'N/A'}</TableCell>
                  <TableCell>
                    {user.role ? (
                        <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                    ) : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {user.status ? (
                        <Badge variant={user.status === 'active' ? 'default' : 'destructive'} 
                               className={user.status === 'active' ? 'bg-green-500' : ''}>
                            {user.status === 'active' ? 'Activo' : 'Inactivo'}
                        </Badge>
                    ) : 'N/A'}
                  </TableCell>
                   <TableCell className="font-mono">
                    {user.id_in_document === user.id ? (
                        <span className='text-green-600'>Coincide</span>
                    ) : (
                        <span className='text-red-600'>{user.id_in_document || 'No existe'}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  No se encontraron usuarios en la colección `/users`.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
