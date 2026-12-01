import React, { useEffect, useState } from 'react';
// const fields = [
//   {
//     id: 1,
//     name: 'Field 1',
//     duration: '2 hours',
//     price: '$100',
//     image:
//       'https://lh3.googleusercontent.com/aida-public/AB6AXuDoNHbwTJmdHCMraY7f-yUBBg5RE8zQ7B_cqFB6HD23SwrfWbEPsaCBBR9UUq4wO_gTu0Zd9Nm7pSG712ccLgMdLKUfLdH0OShAWN6snOV-OkI_Xip5f0FCr2qXf3Ai1NRFQQZkNj3DyZV1YX_LI_GLtiNnpTsRot0H2uTBgcaR9DBiewEGZjbYAejMnJyliDPJzGNKRLV88q2XEtCuz8KpfgdCcWJIVaaVvS74XEmbc8dJUL8L4VxFuBb3lxXqPv_olaB_PvN_rqcR',
//   },
//   {
//     id: 2,
//     name: 'Field 2',
//     duration: '1.5 hours',
//     price: '$75',
//     image:
//       'https://lh3.googleusercontent.com/aida-public/AB6AXuAJcRpz3J1fgCFdpNOkR297D96hkVOKcpDCeFfeLEWJmkioBTY4FKH5QtiQ1vAX8ggBC9NVSXmVhHHxco4bvYj7Wr1LUlJxFU2al9_1h86Oes-oUMmO6aN6JOYVBdt1wecebejznTCisxcp4NjZG_5jfDkPfcKpFgdx-y1rKIbAf0C0t03qy-7uqh8TYQKI62Y1y32_dXXb93JhULdngOR8SK5cKCsB34Qanonqvl7CUvEb_86BYQP1kaVsBTGmEuhME5DMtTGZa3Om',
//   },
//   {
//     id: 3,
//     name: 'Field 2',
//     duration: '1.5 hours',
//     price: '$75',
//     image:
//       'https://lh3.googleusercontent.com/aida-public/AB6AXuAJcRpz3J1fgCFdpNOkR297D96hkVOKcpDCeFfeLEWJmkioBTY4FKH5QtiQ1vAX8ggBC9NVSXmVhHHxco4bvYj7Wr1LUlJxFU2al9_1h86Oes-oUMmO6aN6JOYVBdt1wecebejznTCisxcp4NjZG_5jfDkPfcKpFgdx-y1rKIbAf0C0t03qy-7uqh8TYQKI62Y1y32_dXXb93JhULdngOR8SK5cKCsB34Qanonqvl7CUvEb_86BYQP1kaVsBTGmEuhME5DMtTGZa3Om',
//   },
//   {
//     id: 4,
//     name: 'Field 2',
//     duration: '1.5 hours',
//     price: '$75',
//     image:
//       'https://lh3.googleusercontent.com/aida-public/AB6AXuAJcRpz3J1fgCFdpNOkR297D96hkVOKcpDCeFfeLEWJmkioBTY4FKH5QtiQ1vAX8ggBC9NVSXmVhHHxco4bvYj7Wr1LUlJxFU2al9_1h86Oes-oUMmO6aN6JOYVBdt1wecebejznTCisxcp4NjZG_5jfDkPfcKpFgdx-y1rKIbAf0C0t03qy-7uqh8TYQKI62Y1y32_dXXb93JhULdngOR8SK5cKCsB34Qanonqvl7CUvEb_86BYQP1kaVsBTGmEuhME5DMtTGZa3Om',
//   },
//   {
//     id: 5,
//     name: 'Field 2',
//     duration: '1.5 hours',
//     price: '$75',
//     image:
//       'https://lh3.googleusercontent.com/aida-public/AB6AXuAJcRpz3J1fgCFdpNOkR297D96hkVOKcpDCeFfeLEWJmkioBTY4FKH5QtiQ1vAX8ggBC9NVSXmVhHHxco4bvYj7Wr1LUlJxFU2al9_1h86Oes-oUMmO6aN6JOYVBdt1wecebejznTCisxcp4NjZG_5jfDkPfcKpFgdx-y1rKIbAf0C0t03qy-7uqh8TYQKI62Y1y32_dXXb93JhULdngOR8SK5cKCsB34Qanonqvl7CUvEb_86BYQP1kaVsBTGmEuhME5DMtTGZa3Om',
//   },
//   {
//     id: 6,
//     name: 'Field 2',
//     duration: '1.5 hours',
//     price: '$75',
//     image:
//       'https://lh3.googleusercontent.com/aida-public/AB6AXuAJcRpz3J1fgCFdpNOkR297D96hkVOKcpDCeFfeLEWJmkioBTY4FKH5QtiQ1vAX8ggBC9NVSXmVhHHxco4bvYj7Wr1LUlJxFU2al9_1h86Oes-oUMmO6aN6JOYVBdt1wecebejznTCisxcp4NjZG_5jfDkPfcKpFgdx-y1rKIbAf0C0t03qy-7uqh8TYQKI62Y1y32_dXXb93JhULdngOR8SK5cKCsB34Qanonqvl7CUvEb_86BYQP1kaVsBTGmEuhME5DMtTGZa3Om',
//   },
//   {
//     id: 7,
//     name: 'Field 2',
//     duration: '1.5 hours',
//     price: '$75',
//     image:
//       'https://lh3.googleusercontent.com/aida-public/AB6AXuAJcRpz3J1fgCFdpNOkR297D96hkVOKcpDCeFfeLEWJmkioBTY4FKH5QtiQ1vAX8ggBC9NVSXmVhHHxco4bvYj7Wr1LUlJxFU2al9_1h86Oes-oUMmO6aN6JOYVBdt1wecebejznTCisxcp4NjZG_5jfDkPfcKpFgdx-y1rKIbAf0C0t03qy-7uqh8TYQKI62Y1y32_dXXb93JhULdngOR8SK5cKCsB34Qanonqvl7CUvEb_86BYQP1kaVsBTGmEuhME5DMtTGZa3Om',
//   },
//   // Agrega los otros campos aquí...
// ];
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';


const My_Fields_Page = () => {
  const navigate = useNavigate()
  const [fields, setFields] = useState([]);
  const [filter, setFilter] = useState("Todo");
  const urlImg = "https://lh3.googleusercontent.com/aida-public/AB6AXuAJcRpz3J1fgCFdpNOkR297D96hkVOKcpDCeFfeLEWJmkioBTY4FKH5QtiQ1vAX8ggBC9NVSXmVhHHxco4bvYj7Wr1LUlJxFU2al9_1h86Oes-oUMmO6aN6JOYVBdt1wecebejznTCisxcp4NjZG_5jfDkPfcKpFgdx-y1rKIbAf0C0t03qy-7uqh8TYQKI62Y1y32_dXXb93JhULdngOR8SK5cKCsB34Qanonqvl7CUvEb_86BYQP1kaVsBTGmEuhME5DMtTGZa3Om"


  useEffect(() => {
    const fetchFields = async () => {
      try {
        const response = await api.get('/Court/GetAllFields');
        console.log(response.data);
        setFields(response.data);
      } catch (error) {
        console.error('Error al obtener los campos:', error);
      }
    };

    fetchFields();
  }, []);

  return (
    <div className="relative min-h-screen bg-gray-50 flex flex-col font-[Lexend,sans-serif]">

      <main className="px-40 py-5 flex flex-col items-center flex-1">
        <div className="w-full max-w-[960px]">
          <div className="flex justify-between flex-wrap gap-3 p-4">
            <p className="text-[32px] font-bold text-[#101518]">Soccer Fields</p>
          </div>

          <div className="flex gap-3 p-3 flex-wrap">
            {['Todo', 'Techada', 'Aire Libre'].map((label) => (
              <div
                key={label}
                className={`h-8 flex items-center justify-center rounded-full bg-[#eaeef1] px-4 cursor-pointer ${filter == label && "bg-gray-300"} hover:bg-gray-300 `}
                onClick={() => {setFilter(label)}}
              >
                <p className="text-sm font-medium text-[#101518]">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[repeat(4,minmax(208px,1fr))] p-4 ">
            {fields.filter(c => filter === "Todo" || c.category === filter).map((field) => (
              <div key={field.id} className="flex flex-col gap-3 p-3 rounded-[8px] cursor-pointer hover:bg-gray-200" onClick={() => {navigate("/fieldDetails",{ state: {fieldId: field.id} })}}>
                <div
                  className="aspect-video w-full rounded-xl bg-cover bg-center"
                  style={{ backgroundImage: `url(${urlImg})` }}
                ></div>
                <div>
                  <p className="text-base font-medium text-[#101518]">Cancha {field.name} (F{field.name.slice(0,1)})</p>
                  <p className="text-sm text-[#5c778a]">
                    Duration: {field.duration} | Price: {field.price}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}


export default My_Fields_Page;