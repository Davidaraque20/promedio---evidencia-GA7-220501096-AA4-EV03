import './App.css';
import "primereact/resources/themes/lara-dark-purple/theme.css";
import 'primeicons/primeicons.css';
import 'primereact/resources/primereact.min.css';

import { EstudianteService } from './EstudianteService';
import { DataTable } from 'primereact/datatable';  
import { Column } from 'primereact/column';
import { Component } from 'react';
import { Panel } from 'primereact/panel';
import React from 'react';
import { Menubar } from 'primereact/menubar';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { FloatLabel } from 'primereact/floatlabel';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';

export default class App extends Component {
  constructor() {
    super();
    this.state = {
      visible: false,
      estudiantes: [],
      estudiante: {
        idEstudiante: null,
        nombre: "",
        apellido: "",
        fechaNacimiento: "",
        grado: "",
        materia: ""
      },
      selectedEstudiante: null
    };

    this.estudianteService = new EstudianteService();
    this.save = this.save.bind(this);
    this.delete = this.delete.bind(this);
    this.footer = (
      <div>
        <Button label="Guardar" icon="pi pi-check" onClick={this.save} />
      </div>
    );
    this.Toast = React.createRef();

    this.items = [
      {
        label: "Nuevo",
        icon: "pi pi-fw pi-user-plus",
        command: () => { this.showSaveDialog(false) }
      },
      {
        label: "Editar",
        icon: "pi pi-fw pi-user-edit",
        command: () => { this.showSaveDialog(true) }
      },
      {
        label: "Eliminar",
        icon: "pi pi-fw pi-user-minus",
        command: () => { this.delete() }
      }
    ];
  }

  componentDidMount() {
    this.estudianteService.getAll().then(data => this.setState({ estudiantes: data }));
  }

  // ✅ Guardar o actualizar estudiante
  save() {
    const estudiante = this.state.estudiante;
    if (!estudiante.nombre || !estudiante.apellido) {
      this.Toast.current.show({ severity: "warn", summary: "Atención", detail: "Completa todos los campos" });
      return;
    }

    const serviceCall = estudiante.idEstudiante
      ? this.estudianteService.update(estudiante)
      : this.estudianteService.save(estudiante);

    serviceCall.then(() => {
      this.Toast.current.show({
        severity: "success",
        summary: "Éxito",
        detail: estudiante.idEstudiante ? "Registro actualizado" : "Registro guardado"
      });
      this.setState({ visible: false });
      this.estudianteService.getAll().then(data => this.setState({ estudiantes: data }));
    }).catch(() => {
      this.Toast.current.show({ severity: "error", summary: "Error", detail: "No se pudo guardar" });
    });
  }

  // ✅ Eliminar estudiante
  delete() {
    if (!this.state.selectedEstudiante) {
      this.Toast.current.show({ severity: "warn", summary: "Atención", detail: "Selecciona un estudiante primero" });
      return;
    }

    this.estudianteService.delete(this.state.selectedEstudiante.idEstudiante)
      .then(() => {
        this.Toast.current.show({ severity: "success", summary: "Éxito", detail: "Registro eliminado correctamente" });
        this.estudianteService.getAll().then(data => this.setState({ estudiantes: data }));
      })
      .catch(() => {
        this.Toast.current.show({ severity: "error", summary: "Error", detail: "No se pudo eliminar el registro" });
      });
  }

  // ✅ Mostrar modal de guardar o editar
  showSaveDialog(edit) {
    if (edit) {
      if (!this.state.selectedEstudiante) {
        this.Toast.current.show({ severity: "warn", summary: "Atención", detail: "Selecciona un estudiante para editar" });
        return;
      }
      this.setState({
        visible: true,
        estudiante: { ...this.state.selectedEstudiante }
      });
    } else {
      this.setState({
        visible: true,
        estudiante: {
          idEstudiante: null,
          nombre: "",
          apellido: "",
          fechaNacimiento: "",
          grado: "",
          materia: ""
        }
      });
    }
  }

  render() {
    return (
      <div style={{ width: '80%', margin: '20px auto' }}>
        <Menubar model={this.items} />
        <br />
        <Panel header="Gestión de estudiantes">
          <DataTable
            value={this.state.estudiantes}
            selectionMode="single"
            selection={this.state.selectedEstudiante}
            onSelectionChange={(e) => this.setState({ selectedEstudiante: e.value })}
            paginator rows={5}
          >
            <Column field='idEstudiante' header="ID"></Column>
            <Column field='nombre' header="Nombres"></Column>
            <Column field='apellido' header="Apellidos"></Column>
            <Column field='fechaNacimiento' header="Fecha de nacimiento"></Column>
            <Column field='grado' header="Grado"></Column>
            <Column field='materia' header="Materia"></Column>
          </DataTable>
        </Panel>

        <Dialog header="Estudiantes" visible={this.state.visible} style={{ width: '400px' }}
          footer={this.footer} modal={true} onHide={() => this.setState({ visible: false })}>

          {Object.keys(this.state.estudiante).map((key, index) => (
            key !== 'idEstudiante' ? (
              <div key={index} style={{ marginBottom: '1rem' }}>
                <FloatLabel>
                  <InputText
                    style={{ width: "100%" }}
                    id={key}
                    value={this.state.estudiante[key]}
                    onChange={(e) => {
                      const val = e.target.value;
                      this.setState(prevState => ({
                        estudiante: { ...prevState.estudiante, [key]: val }
                      }));
                    }}
                  />
                  <label htmlFor={key}>{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                </FloatLabel>
              </div>
            ) : null
          ))}

        </Dialog>
        <Toast ref={this.Toast} />
      </div>
    );
  }
}
