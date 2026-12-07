import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AdministradoresService } from '../../services/administradores-service';
import { AlumnosService } from '../../services/alumnos-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { mensajeError } from '../../shared/mensaje-error';

@Component({
  selector: 'app-eliminar-user-modal',
  imports: [MatButtonModule],
  templateUrl: './eliminar-user-modal.html',
  styleUrl: './eliminar-user-modal.scss',
})
export class EliminarUserModal implements OnInit {
  private administradoresService = inject(AdministradoresService);
  private maestrosService = inject(MaestrosService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private dialogRef = inject<MatDialogRef<EliminarUserModal>>(MatDialogRef);
  // Datos que manda la pantalla que abre el modal: el id del registro y el rol
  public data = inject<{ id: number; rol: string }>(MAT_DIALOG_DATA);

  public rol: string = '';

  ngOnInit(): void {
    this.rol = this.data.rol;
  }

  // Cierra el modal indicando que no se eliminó nada
  public cerrar_modal(): void {
    this.dialogRef.close({ isDelete: false });
  }

  // Según el rol, llama a la petición que corresponde y cierra el modal indicando que sí se eliminó
  public eliminarUser(): void {
    if (this.rol === 'administrador') {
      // Un administrador no se borra: se desactiva su usuario (PATCH)
      this.administradoresService.desactivarAdmin(this.data.id).subscribe({
        next: () => {
          this.notificationService.success('Administrador eliminado correctamente');
          this.dialogRef.close({ isDelete: true });
        },
        error: (error) => {
          this.notificationService.error(mensajeError(error, 'Error al eliminar al administrador'));
        }
      });

    } else if (this.rol === 'maestro') {
      // Un maestro se elimina con la petición DELETE
      this.maestrosService.eliminarMaestro(this.data.id).subscribe({
        next: () => {
          this.notificationService.success('Maestro eliminado correctamente');
          this.dialogRef.close({ isDelete: true });
        },
        error: (error) => {
          this.notificationService.error(mensajeError(error, 'Error al eliminar al maestro'));
        }
      });

    } else if (this.rol === 'alumno') {
      // Un alumno se elimina con la petición DELETE
      this.alumnosService.eliminarAlumno(this.data.id).subscribe({
        next: () => {
          this.notificationService.success('Alumno eliminado correctamente');
          this.dialogRef.close({ isDelete: true });
        },
        error: (error) => {
          this.notificationService.error(mensajeError(error, 'Error al eliminar al alumno'));
        }
      });
    }
  }
}
