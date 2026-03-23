from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Ticket, Comment
from .serializers import TicketSerializer, TicketCreateSerializer, CommentSerializer
from users.models import User


class IsClient(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'CLIENT'


class IsAgent(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'AGENT'


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'ADMIN'


class TicketViewSet(viewsets.ModelViewSet):
    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return TicketCreateSerializer
        return TicketSerializer
    
    def get_queryset(self):
        user = self.request.user
        
        if user.role == 'ADMIN':
            return Ticket.objects.all().select_related('created_by', 'assigned_to').prefetch_related('comments')
        elif user.role == 'AGENT':
            return Ticket.objects.filter(
                Q(assigned_to=user) | Q(status='OPEN')
            ).select_related('created_by', 'assigned_to').prefetch_related('comments')
        else:  # CLIENT
            return Ticket.objects.filter(
                created_by=user
            ).select_related('created_by', 'assigned_to').prefetch_related('comments')
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    def update(self, request, *args, **kwargs):
        user = request.user
        ticket = self.get_object()
        
        # Only admin can reassign tickets
        if 'assigned_to' in request.data and user.role != 'ADMIN':
            return Response(
                {'detail': 'Only admins can reassign tickets.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return super().update(request, *args, **kwargs)


class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        ticket_id = self.kwargs.get('ticket_pk')
        
        if user.role == 'ADMIN':
            return Comment.objects.filter(ticket_id=ticket_id).select_related('author', 'ticket')
        elif user.role == 'AGENT':
            return Comment.objects.filter(
                Q(ticket__assigned_to=user) | Q(ticket__created_by=user)
            ).select_related('author', 'ticket')
        else:  # CLIENT
            return Comment.objects.filter(
                ticket__created_by=user
            ).select_related('author', 'ticket')
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
