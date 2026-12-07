import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { provideNativeDateAdapter } from '@angular/material/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { mensajeError } from '../../shared/mensaje-error';
import { DatosMaestro, ErroresFormulario, RegistroMaestro } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-registro-maestros',
  imports: [...SHARED_IMPORTS],
  providers: [provideNativeDateAdapter()],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {

  @Input() rol: string = '';
  @Input() datos_user: DatosMaestro = {} as DatosMaestro;

  private location = inject(Location);
  private activatedRoute = inject(ActivatedRoute);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);

  public maestro: RegistroMaestro = this.maestrosService.esquemaMaestro();
  public errors: ErroresFormulario = {};
  public editar: boolean = false;
  public idUser: number = 0;

  // Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  // La fecha de nacimiento no puede ser futura
  public maxDate: Date = new Date();

  public areas_investigacion: string[] = [
    'Desarrollo Web',
    'Programación',
    'Bases de datos',
    'Redes',
    'Matemáticas',
    'Ciencia de Datos',
    'Inteligencia Artificial',
    'Ingeniería de Software'
  ];

  public materias: string[] = [
    'Aplicaciones Web',
    'Programación 1',
    'Bases de datos',
    'Tecnologías Web',
    'Minería de datos',
    'Desarrollo móvil',
    'Estructuras de datos',
    'Administración de redes',
    'Ingeniería de Software',
    'Administración de S.O.',
    'Inteligencia Artificial',
    'Ciencia de Datos',
    'Aprendizaje Automático',
    'Seguridad Informática',
    'Arquitectura de Computadoras',
    'Compiladores'
  ];

  ngOnInit(): void {
    this.maestro.rol = this.rol || 'maestro';

    // Si la ruta trae un id (registro-usuarios/maestro/:id) estamos en modo edición
    const id = this.activatedRoute.snapshot.params['id'];
    if (id !== undefined) {
      this.editar = true;
      this.idUser = Number(id);
      this.cargarMaestro();
    }
  }

  // Obtiene los datos del maestro por su id y llena el formulario
  private cargarMaestro(): void {
    this.maestrosService.obtenerMaestroPorId(this.idUser).subscribe({
      next: (response) => {
        this.maestro = {
          ...this.maestro,
          id_trabajador: response.id_trabajador,
          first_name: response.user.first_name,
          last_name: response.user.last_name,
          email: response.user.email,
          fecha_nacimiento: this.aFechaLocal(response.fecha_nacimiento),
          telefono: response.telefono,
          rfc: response.rfc,
          cubiculo: response.cubiculo,
          area_investigacion: response.area_investigacion,
          materias_array: [...(response.materias_array ?? [])],
        };
      },
      error: (error) => {
        this.notificationService.error(mensajeError(error, 'No se pudieron cargar los datos del maestro'));
        this.regresar();
      }
    });
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    this.inputType_1 = this.hide_1 ? 'password' : 'text';
    this.hide_1 = !this.hide_1;
  }

  public showPwdConfirmar(): void {
    this.inputType_2 = this.hide_2 ? 'password' : 'text';
    this.hide_2 = !this.hide_2;
  }

  public registrar(): void {
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // El backend espera la fecha como YYYY-MM-DD; la validación garantiza que no es nula
    const data = {
      ...this.maestro,
      rol: this.rol || 'maestro',
      fecha_nacimiento: this.formatearFecha(this.maestro.fecha_nacimiento as Date),
    };

    this.maestrosService.registrarMaestro(data).subscribe({
      next: () => {
        this.notificationService.success('Maestro registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.notificationService.error(mensajeError(error, 'Error al registrar el maestro'));
      }
    });
  }

  // Actualiza los datos del maestro (petición PUT)
  public actualizar(): void {
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // El id del registro viaja en el cuerpo; el correo y la contraseña no se modifican
    const data = {
      id: this.idUser,
      id_trabajador: this.maestro.id_trabajador,
      first_name: this.maestro.first_name,
      last_name: this.maestro.last_name,
      fecha_nacimiento: this.formatearFecha(this.maestro.fecha_nacimiento as Date),
      telefono: this.maestro.telefono,
      rfc: this.maestro.rfc,
      cubiculo: this.maestro.cubiculo,
      area_investigacion: this.maestro.area_investigacion,
      materias_array: this.maestro.materias_array,
    };

    this.maestrosService.actualizarMaestro(data).subscribe({
      next: () => {
        this.notificationService.success('Maestro actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.notificationService.error(mensajeError(error, 'Error al actualizar el maestro'));
      }
    });
  }

  // Agrega o quita una materia de la lista seleccionada
  public checkboxChange(event: { checked: boolean }, materia: string): void {
    if (event.checked) {
      this.maestro.materias_array.push(materia);
    } else {
      this.maestro.materias_array = this.maestro.materias_array.filter((m: string) => m !== materia);
    }
  }

  public revisarSeleccion(materia: string): boolean {
    return this.maestro.materias_array?.includes(materia) ?? false;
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

  private formatearFecha(fecha: Date): string {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }

  // Convierte "1985-06-20T..." en una fecha local, sin que la zona horaria mueva el día
  private aFechaLocal(valor: string | null): Date | null {
    if (!valor) {
      return null;
    }
    const [anio, mes, dia] = valor.slice(0, 10).split('-').map(Number);
    return new Date(anio, mes - 1, dia);
  }
}
