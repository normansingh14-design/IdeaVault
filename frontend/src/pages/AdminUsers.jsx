import Container from "../components/layout/Container";

export default function AdminUsers(){
    return(
        <Container className="py-12">
            <h1 className="text-2xl font-bold text-slate-900">Admin Pageeee</h1>
            <p className="mt-2 text-slate-600">Only admins can see this page</p>
        </Container>
    )
}