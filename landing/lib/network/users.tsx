import {
  addDoc,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "@firebase/firestore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "../firebaseConfig/init";

export const UsersCollection = "users";

export enum UserType {
  admin = "admin",
  inspector = "inspector",
  customer = "customer",
}

export type User = {
  user_id: string;
  type: UserType;
  email?: string;
  display_name?: string;
  firstName?: string;
  lastName?: string;
  address?: {
    city?: string;
    state?: string;
    zip?: string;
    line1?: string;
    line2?: string;
  };
  nameOfBusiness?: string;
  jobTitle?: string;
  emailVerified?: boolean;
  phoneNumber?: string;
  photoURL?: string;
};

export type UpdateUser = {
  user_id: string;
  type?: UserType;
  email?: string;
  display_name?: string;
  firstName?: string;
  lastName?: string;
  address?: {
    city?: string;
    state?: string;
    zip?: string;
    line1?: string;
    line2?: string;
  };
  nameOfBusiness?: string;
  jobTitle?: string;
  emailVerified?: boolean;
  phoneNumber?: string;
  photoURL?: string;
};

export type UserWithId = User & {
  id: string;
};

export const useGetUser = (user_id: string | undefined) => {
  return useQuery<User, Error>(
    [UsersCollection, user_id],
    async () => {
      const docRef = doc(db, UsersCollection, user_id!);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as User;
      } else {
        console.log("No such document!");
        throw "no such document";
      }
    },
    {
      onError: (error) => {
        console.table(error);
      },
      enabled: !!user_id,
    }
  );
};

export const useSetUser = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (user: User) => {
      const docRef = doc(db, UsersCollection, user.user_id);
      // "merge" writes these fields into the account's record and keeps the
      // rest of it. Without it the whole record was replaced at every sign-in,
      // and everything the sign-in page does not send was lost: the address
      // and business typed at sign-up, the signature picture and the Stripe
      // customer id that the dashboard saves, and the access to the Blog studio.
      return setDoc(docRef, user, { merge: true });
      // return addDoc(collection(db, UsersCollection, user.id), user);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries([UsersCollection]);
        queryClient.refetchQueries([UsersCollection]);
      },
      onError: (error) => {
        console.table(error);
      },
    }
  );
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation(
    (user: UpdateUser) => {
      const docRef = doc(db, UsersCollection, user.user_id);
      return updateDoc(docRef, user);
    },
    {
      onSuccess: () => {
        // queryClient.invalidateQueries([UsersCollection]);
        // queryClient.refetchQueries([UsersCollection]);
      },
      onError: (error) => {
        console.table(error);
      },
    }
  );
};

// export const updateUser = () => {
//   const queryClient = useQueryClient();
//   return useMutation(
//     ({ user_id, user }: { user_id: string; user: Partial<User> }) => {
//       return updateDoc(doc(db, UsersCollection, user_id), {
//         ...user,
//       });
//     },
//     {
//       onSuccess: () => {
//         queryClient.invalidateQueries([UsersCollection]);
//         queryClient.refetchQueries([UsersCollection]);
//       },
//     }
//   );
// };
