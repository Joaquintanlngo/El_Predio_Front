import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';

const Field_Details_Page = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { fieldId } = location.state || {};
  console.log(fieldId)
  const [edit, setEdit] = useState(false);

  const [field, setField] = useState(null);

  const [name, setName] = useState("");
  const [isAvailable, setIsAvailable] = useState(false);
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    const fetchField = async () => {
      try {
        const response = await axios.get(`https://localhost:7047/api/Court/GetById`, {
          params: { id: fieldId },
        });
        setField(response.data);
      } catch (error) {
        console.error("Error al obtener la cancha:", error);
      }
    };

    if (fieldId) fetchField();
  }, [fieldId]);

  useEffect(() => {
    if (field) {
      setName(field.name);
      setIsAvailable(field.isAvailable);
      setDuration(field.duration);
      setPrice(field.price);
      setDescription(field.description);
      setCategory(field.category);
    }
  }, [field]);

  const HandleUpdate = async () => {
    try {
      const response = await axios.put("https://localhost:7047/api/Court/Update", {
        id: field.id,
        name,
        duration,
        price,
        description,
        category
      });

      console.log("Actualizado con éxito:", response.data);
      setField(response.data); // actualizar datos locales
      setEdit(false);
    } catch (error) {
      console.error("Error al actualizar la cancha:", error);
    }
  };

  const HandleDelete = async () => {
    try {
      const response = await axios.delete(`https://localhost:7047/api/Court/Delete`, {
        params: { id: field.id },
      });

      console.log("Cancha eliminada con éxito:", response.data);
      navigate(-1);
    } catch (error) {
      console.error("Error al eliminar la cancha:", error);
    }
  };

  if (!field) return <div className="p-8">Cargando cancha...</div>;

  return (
    <div
      className="relative flex min-h-screen flex-col bg-slate-50 group/design-root overflow-x-hidden"
      style={{ fontFamily: 'Lexend, "Noto Sans", sans-serif' }}
    >
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-40 flex justify-center py-5">
          <div className="flex flex-col max-w-[960px] flex-1">
            <div
              className="bg-cover bg-center rounded-xl pt-[132px] mt-4"
              style={{
                backgroundImage:
                  'linear-gradient(0deg, rgba(0,0,0,0.4), rgba(0,0,0,0)), url("https://lh3.googleusercontent.com/aida-public/AB6AXuAM-m55AIIrjsLvIYy0G_OvcfkTj25Oc8T1Q-HgN2_3_pdSxi0y8RG-l9Wc7Hd7azLtpq_igL36KIROUEgvshVdLJ0irKrnPif-Z-tALWY_OvkdvUTTDV5MssO0r7y01mvvkyA0iI9K0XrgDTwxMDJvzQY0RR2xC7XFNKwSnmxEb60pbtbNHLKCrsLenysEEEyYPzWImyfCewKjY9ZL5IzhkdcmtVR5zLqCKSb74EiaWHe1c0I8nL0NbQ-C9qqHzh79X7JOJ3QdVEx-")',
              }}
            >
              <div className="flex justify-between p-4">
                <div className="text-white">
                  <p className="text-2xl font-bold leading-tight">Cancha de Fútbol El Predio</p>
                  <p className="text-base font-medium">
                    Cancha{" "}
                    {edit ? (
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="bg-transparent border-none p-0"
                      />
                    ) : (
                      field.name
                    )}
                  </p>
                </div>
                <button className="rounded-full h-10 px-4 bg-[#1990e5] text-white font-bold">
                  {!field.isAvailable ? "Disponible" : "Bloqueado"}
                </button>
              </div>
            </div>

            <div className="px-4 gap-8 flex">
              <a className="border-b-[3px] border-[#1990e5] text-sm font-bold pt-4 pb-[13px]">
                Descripción General
              </a>
            </div>

            <div className="p-4 grid grid-cols-[20%_1fr] gap-x-6">
              <div className="col-span-2 grid grid-cols-subgrid border-t border-[#d0dde7] py-5">
                <p className="text-[#4e7997] text-sm">Duración</p>
                {!edit ? (
                  <p className="text-sm">{field.duration}</p>
                ) : (
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="bg-transparent border-none p-0 text-sm"
                  />
                )}
              </div>

              <div className="col-span-2 grid grid-cols-subgrid border-t border-[#d0dde7] py-5">
                <p className="text-[#4e7997] text-sm">Precio</p>
                {!edit ? (
                  <p className="text-sm">${field.price}</p>
                ) : (
                  <p>
                    $<input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="bg-transparent border-none p-0 text-sm"
                    />
                  </p>
                )}
              </div>

              <div className="col-span-2 grid grid-cols-subgrid border-t border-[#d0dde7] py-5">
                <p className="text-[#4e7997] text-sm">Descripción</p>
                {!edit ? (
                  <p className="text-sm">{field.description}</p>
                ) : (
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-transparent border-none p-0 text-sm"
                  />
                )}
              </div>

              <div className="col-span-2 grid grid-cols-subgrid border-t border-b border-[#d0dde7] py-5">
                <p className="text-[#4e7997] text-sm">Categoría</p>
                {!edit ? (
                  <p className="text-sm">{field.category}</p>
                ) : (
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="bg-transparent border-none p-0 text-sm"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 px-4 py-3">
              {edit ? (
                <button
                  className="rounded-full h-10 px-4 bg-[#e7eef3] text-sm font-bold"
                  onClick={() => {
                    setEdit(false);
                    setName(field.name);
                    setIsAvailable(field.isAvailable);
                    setDuration(field.duration);
                    setPrice(field.price);
                    setDescription(field.description);
                    setCategory(field.category);
                  }}
                >
                  Cancelar
                </button>
              ) : (
                <button
                  className="rounded-full h-10 px-4 bg-[#e7eef3] text-sm font-bold"
                  onClick={() => setEdit(true)}
                >
                  Editar
                </button>
              )}
              {edit ? (
                <button
                  className="rounded-full h-10 px-4 bg-[#1990e5] text-white text-sm font-bold"
                  onClick={HandleUpdate}
                >
                  Guardar cambios
                </button>
              ) : (
                <button
                  className="rounded-full h-10 px-4 bg-[#1990e5] text-white text-sm font-bold"
                  onClick={HandleDelete}
                >
                  Eliminar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Field_Details_Page;
