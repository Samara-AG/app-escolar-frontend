import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { RegistroAdmin } from '../../partials/registro-admin/registro-admin';
import { RegistroAlumnos } from '../../partials/registro-alumnos/registro-alumnos';
import { RegistroMaestros } from '../../partials/registro-maestros/registro-maestros';

@Component({
  selector: 'app-registro-usuarios-screen',
  imports: [
    ...SHARED_IMPORTS,
    RegistroAdmin,
    RegistroAlumnos,
    RegistroMaestros
  ],
  templateUrl: './registro-usuarios-screen.html',
  styleUrl: './registro-usuarios-screen.scss',
})
export class RegistroUsuariosScreen implements OnInit {
  //Realizamos la inyección de dependencias para los servicios que se utilizarán en el componente
  // Inyectamos el servicio de autenticación para manejar la sesión del usuario
  public authService: AuthService = inject(AuthService);
  private location = inject(Location);
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);

  // Declarar variables globales que se utilizarán en el componente
  public editar: boolean = false;
  // JSON para almacenar los datos del usuario que se está registrando o editando
  public user: any = {};
  // Id del registro que se edita (viene en la URL)
  public idUser: number = 0;

  //Banderas para el tipo de usuario
  public isAdmin: boolean = false;
  public isAlumno: boolean = false;
  public isMaestro: boolean = false;

  public tipo_user: string = "";
  public tipo: string = "registro-usuarios";
  public rol: string = "";

  constructor() { }

  ngOnInit(): void {
    // Si la ruta es registro-usuarios/:rol/:id, la pantalla funciona en modo edición
    const rol = this.activatedRoute.snapshot.params['rol'];
    const id = this.activatedRoute.snapshot.params['id'];

    if (rol !== undefined && id !== undefined) {
      if (!['administrador', 'maestro', 'alumno'].includes(rol)) {
        this.router.navigate(['/home']);
        return;
      }
      this.editar = true;
      this.rol = rol;
      this.idUser = Number(id);
      // Se marca el tipo de usuario y se muestra su formulario, que carga sus propios datos con el id de la URL
      this.user.tipo_usuario = rol;
      this.mostrarFormulario(rol);
    }
  }

  public goBack() {
    this.location.back();
  }

  public radioChange(event: any) {
    this.mostrarFormulario(event.value);
  }

  // Activa el formulario del tipo de usuario seleccionado
  private mostrarFormulario(tipo: string): void {
    this.isAdmin = tipo === 'administrador';
    this.isAlumno = tipo === 'alumno';
    this.isMaestro = tipo === 'maestro';
    this.tipo_user = tipo;
  }

}
