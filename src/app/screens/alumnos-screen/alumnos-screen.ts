import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AlumnoApi } from '../../interfaces/usuarios.interfaces';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';

@Component({
  selector: 'app-alumnos-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit {
  private authService = inject(AuthService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'matricula',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'curp',
    'rfc',
    'edad',
    'telefono',
    'ocupacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<AlumnoApi>([]);

  // La tabla está dentro de un @if, por eso el paginador se asigna cuando aparece en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  // Igual que el paginador: el ordenamiento se conecta cuando la tabla aparece en la vista
  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    this.configurarTabla();
    this.obtenerAlumnos();
  }

  // El nombre y los apellidos vienen dentro de "user", por eso hay que decirle a la tabla
  // de dónde sacar el valor para ordenar y sobre qué texto buscar
  private configurarTabla(): void {
    this.dataSource.sortingDataAccessor = (alumno: AlumnoApi, columna: string): string | number => {
      switch (columna) {
        case 'matricula': {
          const numero = Number(alumno.matricula);
          return isNaN(numero) ? alumno.matricula : numero;
        }
        case 'nombre':
          return alumno.user.first_name.toLowerCase();
        case 'apellidos':
          return alumno.user.last_name.toLowerCase();
        default:
          return '';
      }
    };

    this.dataSource.filterPredicate = (alumno: AlumnoApi, filtro: string): boolean => {
      const nombreCompleto = `${alumno.user.first_name} ${alumno.user.last_name}`.toLowerCase();
      return nombreCompleto.includes(filtro);
    };
  }

  public applyFilter(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  public obtenerAlumnos(): void {
    this.cargando = true;
    this.alumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      }
    });
  }

  // idAlumno identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idAlumno: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'alumno' && userId === idUsuario)) {
      this.router.navigate(['registro-usuarios', 'alumno', idAlumno]);
    } else {
      this.notificationService.error('No tienes permisos para editar este alumno');
    }
  }

  // Elimina a un alumno después de confirmar en un modal
  public delete(idAlumno: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    // El administrador puede eliminar a cualquier alumno; un alumno solo su propio registro
    if (this.rol === 'administrador' || (this.rol === 'alumno' && userId === idUsuario)) {
      const dialogRef = this.dialog.open(EliminarUserModal, {
        data: { id: idAlumno, rol: 'alumno' }, // Se pasan valores al modal
        height: '288px',
        width: '328px',
      });

      // Después de cerrar el modal se actualiza la lista solo si se eliminó
      dialogRef.afterClosed().subscribe((result) => {
        if (result?.isDelete) {
          this.obtenerAlumnos();
        }
      });
    } else {
      this.notificationService.error('No tienes permisos para eliminar a este alumno');
    }
  }
}
