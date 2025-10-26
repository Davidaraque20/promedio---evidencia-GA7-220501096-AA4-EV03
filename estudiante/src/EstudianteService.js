import axios from 'axios';

export class EstudianteService {
  baseUrl = "http://localhost:8080/estudiantes";

  getAll() {
    return axios.get(this.baseUrl + "/mostrar").then(res => res.data);
  }

  save(estudiante) {
    return axios.post(this.baseUrl + "/nuevo", estudiante).then(res => res.data);
  }

  update(estudiante) {
    return axios.post(this.baseUrl + "/modificar", estudiante).then(res => res.data);
  }

  delete(id) {
    return axios.delete(this.baseUrl + "/eliminar/" + id).then(res => res.data);
  }
}
