import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

const dummyData = [
  {
    firstName: "Juan",
    lastName: "Dela Cruz",
    birthday: "1980-05-15",
    contactNumber: "09123456789",
    purok: "1",
    houseAddress: "123 Mabini St.",
    status: "Active",
  },
  {
    firstName: "Maria",
    lastName: "Clara",
    birthday: "1995-10-20",
    contactNumber: "09187654321",
    purok: "2",
    houseAddress: "456 Rizal Ave.",
    status: "Active",
  },
  {
    firstName: "Pedro",
    lastName: "Penduko",
    birthday: "1975-02-08",
    contactNumber: "09998887777",
    purok: "3",
    houseAddress: "789 Bonifacio St.",
    status: "Inactive",
  },
  {
    firstName: "Nena",
    lastName: "Santos",
    birthday: "2000-12-01",
    contactNumber: "09554443333",
    purok: "1",
    houseAddress: "101 Aguinaldo Highway",
    status: "Active",
  },
  {
    firstName: "Jose",
    lastName: "Rizal",
    birthday: "1960-06-19",
    contactNumber: "09223334444",
    purok: "5",
    houseAddress: "220 Luna St.",
    status: "Active",
  }
];

export async function seedDummyData() {
  try {
    const residentsRef = collection(db, 'residents');
    for (const data of dummyData) {
      await addDoc(residentsRef, {
        ...data,
        createdAt: serverTimestamp(),
        photoUrl: null
      });
    }
    console.log("Dummy data seeded successfully");
  } catch (error) {
    console.error("Error seeding dummy data", error);
  }
}
