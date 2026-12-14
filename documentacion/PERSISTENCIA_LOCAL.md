# Persistencia local

La clave `portfolio-r4-contenido-v1` contiene un respaldo JSON validado por estructura. Las lecturas y escrituras están protegidas con `try/catch`; un JSON corrupto se descarta y se reconstruye desde la semilla sin dejar la interfaz en blanco.
