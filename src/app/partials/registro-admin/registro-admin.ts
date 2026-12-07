import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { AdministradoresService } from '../../services/administradores-service';
//Importar la interfaz de datos del administrador
import { DatosAdministrador, ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-admin',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-admin.html',
  styleUrl: './registro-admin.scss',
})
export class RegistroAdmin implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosAdministrador = {} as DatosAdministrador;

  //Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  //Inyectar la ruta activa para leer el id del administrador cuando se está editando
  private activatedRoute = inject(ActivatedRoute);
  //Inyectar el servicio de administradores para poder registrar y actualizar los datos del administrador
  private administradoresService = inject(AdministradoresService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);


  //Declarar las variables para el formulario de registro
  public admin: DatosAdministrador = this.administradoresService.esquemaAdmin();
  public errors: ErroresFormulario = {};
  public editar: boolean = false;
  public idUser: number = 0;

  //Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() { }

  ngOnInit(): void {
    this.admin.rol = this.rol || 'administrador';

    // Si la ruta trae un id (registro-usuarios/administrador/:id) estamos en modo edición
    const id = this.activatedRoute.snapshot.params['id'];
    if (id !== undefined) {
      this.editar = true;
      this.idUser = Number(id);
      this.cargarAdmin();
    }
  }

  // Obtiene los datos del administrador por su id y llena el formulario
  private cargarAdmin(): void {
    this.administradoresService.obtenerAdminPorId(this.idUser).subscribe({
      next: (response) => {
        this.admin = {
          ...this.admin,
          clave_admin: response.clave_admin,
          first_name: response.user.first_name,
          last_name: response.user.last_name,
          email: response.user.email,
          telefono: response.telefono,
          rfc: response.rfc,
          edad: response.edad,
          ocupacion: response.ocupacion,
        };
      },
      error: (error) => {
        this.notificationService.error(mensajeError(error, 'No se pudieron cargar los datos del administrador'));
        this.regresar();
      }
    });
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    } else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar(): void {
    if (this.inputType_2 === 'password') {
      this.inputType_2 = 'text';
      this.hide_2 = true;
    } else {
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }

  public registrar() {
    // Lógica para validar si el usuario administrador trae datos o no en los campos del formulario
    this.errors = {};
    this.errors = this.administradoresService.validarAdmin(this.admin, this.editar);

    console.log('Errores de validación:', this.errors);

    // Si hay errores de validación, no se procede con el registro o actualización
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    //Validar que las contraseñas coincidan
    if (this.admin.password !== this.admin.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.admin.password = '';
      this.admin.confirmar_password = '';
      return;
    }

    //Asegurar que el rol se envíe al backend
    this.admin.rol = this.rol || 'administrador';

    //Lógica para registrar o actualizar los datos del administrador
    this.administradoresService.registrarAdmin(this.admin).subscribe(
      (response) => {
        //Dentro del response se puede obtener el mensaje de éxito o error del backend, así como los datos del administrador registrado
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Administrador registrado correctamente');
        this.regresar();
      }, (error) => {
        console.error('Error al registrar el administrador:', error);
        this.notificationService.error(mensajeError(error, 'Error al registrar el administrador'));
      }
    )
  }

  // Actualiza los datos del administrador (petición PUT)
  public actualizar(): void {
    this.errors = {};
    this.errors = this.administradoresService.validarAdmin(this.admin, this.editar);

    // Si hay errores de validación, no se envía nada
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // El id del registro viaja en el cuerpo; el correo y la contraseña no se modifican
    const data = {
      id: this.idUser,
      clave_admin: this.admin.clave_admin,
      first_name: this.admin.first_name,
      last_name: this.admin.last_name,
      telefono: this.admin.telefono,
      rfc: this.admin.rfc,
      edad: this.admin.edad,
      ocupacion: this.admin.ocupacion,
    };

    this.administradoresService.actualizarAdmin(data).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Administrador actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        console.error('Error al actualizar el administrador:', error);
        this.notificationService.error(mensajeError(error, 'Error al actualizar el administrador'));
      }
    });
  }

  public soloLetras(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);

    if (
      !(charCode >= 65 && charCode <= 90) &&
      !(charCode >= 97 && charCode <= 122) &&
      charCode !== 32
    ) {
      event.preventDefault();
    }
  }
}
