import { db } from "../lib/firebase";
import {
    doc,
    getDoc,
    setDoc,
    collection,
    query,
    where,
    getDocs
} from "firebase/firestore";
import type { UserProfile } from "../types";

export const UserService = {
    async getUserProfile(uid: string): Promise<UserProfile | null> {
        const docRef = doc(db, "users", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data() as UserProfile;
        }
        return null;
    },

    async createUserProfile(user: UserProfile): Promise<void> {
        const now = Date.now();
        const userWithTimestamps = {
            ...user,
            createdAt: now,
            updatedAt: now
        };
        await setDoc(doc(db, "users", user.uid), userWithTimestamps);
    },

    async createChildProfile(parentUid: string, childName: string): Promise<UserProfile> {
        const childUid = crypto.randomUUID();
        const childProfile: UserProfile = {
            uid: childUid,
            displayName: childName,
            role: 'student',
            parentId: parentUid,
            membershipTier: 'family', // Inherits from parent in this model
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        // Create child doc
        await setDoc(doc(db, "users", childUid), childProfile);

        // Update parent doc to include child in childIds
        const parentRef = doc(db, "users", parentUid);
        const parentSnap = await getDoc(parentRef);
        if (parentSnap.exists()) {
            const parentData = parentSnap.data() as UserProfile;
            const currentChildren = parentData.childIds || [];
            await setDoc(parentRef, {
                ...parentData,
                childIds: [...currentChildren, childUid],
                updatedAt: Date.now()
            });
        }

        return childProfile;
    },

    async getChildren(parentUid: string): Promise<UserProfile[]> {
        const q = query(
            collection(db, "users"),
            where("parentId", "==", parentUid)
        );

        const querySnapshot = await getDocs(q);
        const children: UserProfile[] = [];
        querySnapshot.forEach((doc) => {
            children.push(doc.data() as UserProfile);
        });
        return children;
    }
};
