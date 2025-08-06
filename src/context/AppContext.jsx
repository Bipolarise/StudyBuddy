import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
// import axios from "axios";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updateEmail,
} from "firebase/auth";

import { getDoc, doc, setDoc, updateDoc } from "firebase/firestore";

import { db, auth } from "@/config/Firebase";
import { toast } from "react-toastify";

const AppContext = createContext(); // creating context

export function UseAppContextProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function signIn(email, password) {
    try {
      const data = await signInWithEmailAndPassword(auth, email, password);
      const usersCollection = doc(db, "users/" + data.user.uid);
      let snapshot = await getDoc(usersCollection);
      if (snapshot.exists) {
        const snapshotvalue = snapshot.data();

        setUser(snapshotvalue);
        return {
          success: true,
          user: snapshotvalue,
        };
      } else {
        logOut();
        return {
          success: false,
          message: "User Data Not Found",
        };
      }
    } catch (e) {
      return {
        success: false,
        message: e?.message || "Internal Server Error",
      };
    }
  }

  async function createAccount(customerData) {
    try {
      const data = await createUserWithEmailAndPassword(
        auth,
        customerData.email,
        customerData.password
      );
      const userRef = doc(db, "users/" + data.user.uid);

      let userdata = {
        email: data.user.email,
        name: customerData.name,
        uid: data.user.uid,
        type: "user",
        createdAt: new Date().toISOString(),
      };
      console.log(userdata);
      setDoc(userRef, userdata);
      setUser(userdata);
      return {
        success: true,
      };
    } catch (e) {
      return {
        success: false,
        message: e?.message || "Internal Server Error",
      };
    }
  }

  async function logOut() {
    return await signOut(auth);
  }

  async function setResetPasswordLink(email) {
    return sendPasswordResetEmail(auth, email)
      .then(() => {
        return true;
      })
      .catch((error) => {
        // const errorCode = error.code;
        // const errorMessage = error.message;
        return error.message;
        // ..
      });
  }

  async function updateAuthProfile(name, email, password) {
    try {
      const loggedUser = auth.currentUser;

      if (!password) {
        throw new Error("Old password is required for authentication.");
      }

      // Reauthenticate the user with the old password
      const credential = EmailAuthProvider.credential(
        loggedUser.email,
        password
      );
      await reauthenticateWithCredential(loggedUser, credential);

      // Update email if it has changed
      if (email && email !== loggedUser.email) {
        await updateEmail(loggedUser, email);
      }

      // Update the user document in Firestore
      const userRef = doc(db, "users", loggedUser.uid);
      await updateDoc(userRef, {
        email: email || loggedUser.email,
        name: name || user.name,
        uid: loggedUser.uid,
        type: user.type,
      });

      // Update local state or context
      setUser({
        email: email || loggedUser.email,
        name: name || user.name,
        uid: loggedUser.uid,
        type: user.type,
      });

      console.log("Profile updated successfully.");
      return {
        success: true,
        message: "Profile Updated Successfully",
      };
    } catch (e) {
      console.error(e);
      return {
        success: false,
        message: e?.message || "Internal Server Error",
      };
    }
  }

  async function updateAuthPassword(oldpassword, newPassword) {
    try {
      const loggeduser = auth.currentUser;
      const credential = EmailAuthProvider.credential(user.email, oldpassword);

      // auth.currentUser as first param
      await reauthenticateWithCredential(loggeduser, credential);
      await updatePassword(loggeduser, newPassword);

      return {
        success: true,
        message: "Profile Updated Successfully",
      };
    } catch (e) {
      return {
        success: false,
        message: e?.message || "Internal Server Error",
      };
    }
  }

  const unsubscribe = useCallback(async () => {
    setLoading(true);
    try {
      // verify token , check f user is logged in

      onAuthStateChanged(auth, async (currentuser) => {
        if (currentuser) {
          const usersCollection = doc(db, "users/" + currentuser.uid);
          let snapshot = await getDoc(usersCollection);
          const data = snapshot.data();

          if (data?.uid) {
            setUser(data);
            setLoading(false);
          } else {
            setLoading(false);

            logOut();
          }
        } else {
          logOut();
          setLoading(false);
          setUser(null);
        }
      });
    } catch (err) {}
  }, []);

  useEffect(() => {
    //loading true
    setLoading(true);

    unsubscribe();
  }, [unsubscribe]);

  return (
    <AppContext.Provider
      value={{
        loading,
        user,
        signIn,
        createAccount,
        logOut,
        setResetPasswordLink,
        updateAuthProfile,
        updateAuthPassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// export the whole context
export function useAppContext() {
  return useContext(AppContext);
}
