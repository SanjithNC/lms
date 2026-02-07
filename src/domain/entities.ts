import { StudentState, BookState } from '../types/governance';

export interface AuditEntry {
    id: string;
    timestamp: number;
    action: string;
    details: string;
}

export class Student {
    constructor(
        public readonly id: string,
        public readonly name: string,
        public readonly rollNumber: string,
        public readonly email: string,
        public state: StudentState = StudentState.Active,
        public readonly issuedBookIds: string[] = [],
        // Registration Fields
        public isRegistered: boolean = false,
        public username?: string,
        public password?: string,
        // Fine Tracking
        public fineBalance: number = 0
    ) { }
}

export class Book {
    constructor(
        public readonly id: string, // Accession No
        public readonly title: string,
        // Detailed Meta-Data
        public readonly author?: string,
        public readonly callNo?: string,
        public readonly callBgExtension?: string,
        public readonly volume?: string,
        public readonly edition?: string,
        public readonly price?: number,
        public readonly publisher?: string,
        public readonly publisherPlace?: string,
        public readonly publishingYear?: string,
        public readonly supplier?: string,
        public readonly supplierPlace?: string,
        public readonly billDate?: string,
        public readonly dateOfEntry?: string,
        public readonly department?: string,
        public readonly copies?: number,
        public readonly isReference?: boolean,
        public readonly isShifted?: boolean,

        // Governance State
        public state: BookState = BookState.Available,
        public heldByStudentId: string | null = null,
        public reservedByStudentId: string | null = null
    ) { }
}
