import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { MaestroApi } from '../../interfaces/usuarios.interfaces';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';

@Component({
  selector: 'app-maestros-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  private authService = inject(AuthService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'id_trabajador',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<MaestroApi>([]);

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
    this.obtenerMaestros();
  }

  // El nombre y los apellidos vienen dentro de "user", por eso hay que decirle a la tabla
  // de dónde sacar el valor para ordenar y sobre qué texto buscar
  private configurarTabla(): void {
    this.dataSource.sortingDataAccessor = (maestro: MaestroApi, columna: string): string | number => {
      switch (columna) {
        case 'id_trabajador': {
          const numero = Number(maestro.id_trabajador);
          return isNaN(numero) ? maestro.id_trabajador : numero;
        }
        case 'nombre':
          return maestro.user.first_name.toLowerCase();
        case 'apellidos':
          return maestro.user.last_name.toLowerCase();
        default:
          return '';
      }
    };

    this.dataSource.filterPredicate = (maestro: MaestroApi, filtro: string): boolean => {
      const nombreCompleto = `${maestro.user.first_name} ${maestro.user.last_name}`.toLowerCase();
      return nombreCompleto.includes(filtro);
    };
  }

  public applyFilter(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  public obtenerMaestros(): void {
    this.cargando = true;
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de maestros');
      }
    });
  }

  // idMaestro identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idMaestro: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'maestro' && userId === idUsuario)) {
      this.router.navigate(['registro-usuarios', 'maestro', idMaestro]);
    } else {
      this.notificationService.error('No tienes permisos para editar este maestro');
    }
  }

  // Elimina a un maestro después de confirmar en un modal
  public delete(idMaestro: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    // El administrador puede eliminar a cualquier maestro; un maestro solo su propio registro
    if (this.rol === 'administrador' || (this.rol === 'maestro' && userId === idUsuario)) {
      const dialogRef = this.dialog.open(EliminarUserModal, {
        data: { id: idMaestro, rol: 'maestro' }, // Se pasan valores al modal
        height: '288px',
        width: '328px',
      });

      // Después de cerrar el modal se actualiza la lista solo si se eliminó
      dialogRef.afterClosed().subscribe((result) => {
        if (result?.isDelete) {
          this.obtenerMaestros();
        }
      });
    } else {
      this.notificationService.error('No tienes permisos para eliminar a este maestro');
    }
  }
}
