

'use client';

import { useState, useContext, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { User } from '@/lib/mock-data';
import { PlusCircle, PenSquare, Eye, EyeOff, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { UsersContext } from '@/context/UsersContext';
import { useToast } from '@/hooks/use-toast';
import { WithId } from '@/firebase';

export default function AdminUsersPage() {
  const { users, addUser, updateUser, updateUserStatus, deleteUser } = useContext(UsersContext);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<WithId<User> | null>(null);
  const { toast } = useToast();

  const displayedUsers = useMemo(() => {
    return users.filter(u => u.role === 'teacher' || u.role === 'director');
  }, [users]);

  const handleAddUser = async (user: Omit<User, 'id' | 'status'>) => {
    if(!user.password) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'La contraseña es obligatoria para crear un usuario.',
        });
        return;
    }
    try {
      await addUser({ name: user.name, email: user.email, password: user.password, role: user.role });
      toast({
        title: 'Éxito',
        description: 'Usuario creado exitosamente.',
      });
      closeForm();
    } catch (error: any) {
      let description = 'No se pudo crear el usuario.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'Ya existe un usuario con este correo electrónico.';
      }
      toast({
        variant: 'destructive',
        title: 'Error al crear usuario',
        description: description,
      });
    }
  };

  const handleUpdateUser = (updatedUser: Partial<User> & { id: string }) => {
    try {
      updateUser(updatedUser);
      toast({
        title: 'Éxito',
        description: 'Usuario actualizado exitosamente.',
      });
      closeForm();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo actualizar el usuario.',
      });
    }
  }

  const handleStatusChange = (userId: string, newStatus: 'active' | 'inactive') => {
     try {
      updateUserStatus(userId, newStatus);
      toast({
        title: 'Éxito',
        description: 'El estado del usuario ha sido actualizado.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo actualizar el estado del usuario.',
      });
    }
  };
  
  const handleDeleteUser = (userId: string) => {
    try {
      deleteUser(userId);
      toast({
        title: 'Éxito',
        description: 'Usuario eliminado exitosamente.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo eliminar el usuario. Es posible que deba ser eliminado manualmente desde la consola de Firebase.',
      });
    }
  }

  const openEditForm = (user: WithId<User>) => {
    setEditingUser(user);
    setIsFormOpen(true);
  }

  const openCreateForm = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  }

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  }


  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Gestionar Usuarios</CardTitle>
              <CardDescription>Crear, editar y cambiar el estado de cuentas para directores y profesores.</CardDescription>
            </div>
            <Button onClick={openCreateForm}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Crear Usuario
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Correo Electrónico</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedUsers.map(user => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                  </TableCell>
                  <TableCell>
                     <Badge variant={user.status === 'active' ? 'default' : 'destructive'} 
                           className={user.status === 'active' ? 'bg-green-500' : ''}>
                      {user.status === 'active' ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditForm(user)}>
                        <PenSquare className="h-4 w-4" />
                        <span className="sr-only">Editar</span>
                      </Button>
                       <Select
                          value={user.status}
                          onValueChange={(newStatus: 'active' | 'inactive') => handleStatusChange(user.id, newStatus)}
                      >
                          <SelectTrigger className="w-[120px]">
                              <SelectValue placeholder="Cambiar estado" />
                          </SelectTrigger>
                          <SelectContent>
                              <SelectItem value="active">Activo</SelectItem>
                              <SelectItem value="inactive">Inactivo</SelectItem>
                          </SelectContent>
                      </Select>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="icon">
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Eliminar</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. Esto eliminará permanentemente la
                              cuenta del usuario de la base de datos de la aplicación. La cuenta de autenticación de Firebase deberá ser eliminada manualmente.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteUser(user.id)}>
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <UserFormDialog
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={editingUser ? handleUpdateUser : handleAddUser}
        user={editingUser}
      />
    </>
  );
}

function UserFormDialog({ isOpen, onClose, onSubmit, user }: { isOpen: boolean, onClose: () => void, onSubmit: (user: any) => void, user: WithId<User> | null }) {
  const [showPassword, setShowPassword] = useState(false);
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as 'director' | 'teacher';
    
    if (user) {
        // Editing existing user
        const updatedUser: Partial<User> & { id: string } = {
            id: user.id,
            name: name || user.name,
            role: role || user.role,
        };

        // Only include the password if a new one was entered
        if (password) {
            updatedUser.password = password;
        }
        
        onSubmit(updatedUser);

    } else {
        // Creating new user
        if (name && email && password && role) {
          onSubmit({ name, email, password, role });
        }
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{user ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</DialogTitle>
          <DialogDescription>
            {user ? 'Realice cambios en la cuenta aquí.' : 'Complete los detalles para crear una nueva cuenta.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre Completo</Label>
              <Input id="name" name="name" defaultValue={user?.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input id="email" name="email" type="email" defaultValue={user?.email} required disabled={!!user} />
               {user && <p className="text-xs text-muted-foreground">El correo electrónico no se puede cambiar.</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? 'text' : 'password'} placeholder={user ? 'Dejar en blanco para no cambiar' : ''} required={!user} />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setShowPassword(prev => !prev)}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="sr-only">Toggle password visibility</span>
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Rol</Label>
              <Select name="role" defaultValue={user?.role} required>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Seleccione un rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="director">Director</SelectItem>
                  <SelectItem value="teacher">Profesor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Guardar Cambios</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
